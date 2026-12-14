from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, Header, Query
from pathlib import Path
import pandas as pd
from io import BytesIO
from uuid import UUID

from app.core.dependencies import get_current_user
from app.core.supabase import get_user_supabase

from app.services.csv_cleaning_service import clean_candidate_dataframe
from app.services.csv_validation_service import validate_candidate_dataframe
from app.services.csv_duplicate_service import (
    detect_csv_duplicates,
    detect_database_duplicates,
    get_existing_candidate_emails,
)

# from app.services.csv_import_service import import_candidates
from app.schemas.import_schema import CandidateImportRequest

# from app.services.import_batch_service import create_import_batch, update_import_batch
from app.services.atomic_import_service import atomic_import_candidates
from app.services.import_history_service import (
    get_import_history,
    get_import_batch_by_id,
)

router = APIRouter(prefix="/api/imports", tags=["Candidate Import"])

MAX_FILE_SIZE = 5 * 1024 * 1024

REQUIRED_COLUMNS = {
    "full_name",
    "email",
    "phone",
    "experience",
    "skills",
    "current_stage",
}

OPTIONAL_COLUMNS = {"notice_period_days"}


@router.post("/upload")
async def upload_candidates_csv(file: UploadFile = File(...)):
    if Path(file.filename).suffix.lower() != ".csv":
        raise HTTPException(status_code=400, detail="Only CSV files are allowed.")

    content = await file.read()

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="CSV file must not exceed 5 MB.")

    if not content:
        raise HTTPException(status_code=400, detail="Uploaded CSV file is empty.")

    try:
        df = pd.read_csv(BytesIO(content))
    except Exception:
        raise HTTPException(
            status_code=400, detail="Unable to read CSV file. Please check its format."
        )

    df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")

    uploaded_columns = set(df.columns)

    missing_columns = REQUIRED_COLUMNS - uploaded_columns

    if missing_columns:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "CSV is missing required columns.",
                "missing_columns": sorted(missing_columns),
            },
        )

    allowed_columns = REQUIRED_COLUMNS | OPTIONAL_COLUMNS

    unexpected_columns = uploaded_columns - allowed_columns

    return {
        "message": "CSV structure validated successfully.",
        "filename": file.filename,
        "total_records": len(df),
        "columns": df.columns.tolist(),
        "unexpected_columns": sorted(unexpected_columns),
    }


def get_authenticated_db(authorization: str, current_user):

    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ", 1)[1]

    if not token:
        raise HTTPException(status_code=401, detail="Missing authentication token")

    db = get_user_supabase(token)

    return db, current_user.id


@router.post("/preview")
async def preview_candidates_csv(
    file: UploadFile = File(...),
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):
    # Step 1: Authenticate user
    db, user_id = get_authenticated_db(authorization, current_user)

    # Step 2: Validate file extension
    if Path(file.filename).suffix.lower() != ".csv":
        raise HTTPException(status_code=400, detail="Only CSV files are allowed.")

    # Step 3: Read file
    content = await file.read()

    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File size cannot exceed 5MB.")

    # Step 4: Parse CSV
    try:
        df = pd.read_csv(BytesIO(content))
    except Exception:
        raise HTTPException(status_code=400, detail="Unable to read CSV file.")

    if df.empty:
        raise HTTPException(
            status_code=400, detail="CSV contains no candidate records."
        )

    # Step 5: Normalize column names
    df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")

    # Step 6: Validate required columns
    missing_columns = REQUIRED_COLUMNS - set(df.columns)

    if missing_columns:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "Required columns are missing.",
                "missing_columns": sorted(missing_columns),
            },
        )

    unexpected_columns = set(df.columns) - REQUIRED_COLUMNS - OPTIONAL_COLUMNS

    # Step 7: Clean candidate data
    df = clean_candidate_dataframe(df)

    # Step 8: Validate candidate records
    df = validate_candidate_dataframe(df)

    # Step 9: Detect duplicates inside uploaded CSV
    df = detect_csv_duplicates(df)

    # Step 10: Fetch existing candidate emails from Supabase
    try:
        existing_emails = get_existing_candidate_emails(db, user_id)
    except Exception:
        raise HTTPException(
            status_code=500, detail="Unable to check existing candidates."
        )

    # Step 11: Detect duplicates against database
    df = detect_database_duplicates(df, existing_emails)

    # Step 12: Convert DataFrame into JSON-safe records
    records = []

    for record in df.to_dict(orient="records"):
        clean_record = {}

        for key, value in record.items():

            if value is None:
                clean_record[key] = None

            elif isinstance(value, (list, dict)):
                clean_record[key] = value

            elif pd.isna(value):
                clean_record[key] = None

            elif hasattr(value, "item"):
                clean_record[key] = value.item()

            else:
                clean_record[key] = value

        records.append(clean_record)

    # Step 13: Calculate summary
    total_records = len(df)
    valid_records = int(df["is_valid"].sum())
    invalid_records = total_records - valid_records

    csv_duplicates = int(df["is_duplicate"].sum())
    database_duplicates = int(df["database_duplicate"].sum())

    # Step 14: Return preview
    return {
        "message": "CSV preview generated successfully.",
        "filename": file.filename,
        "summary": {
            "total_records": total_records,
            "valid_records": valid_records,
            "invalid_records": invalid_records,
            "csv_duplicates": csv_duplicates,
            "database_duplicates": database_duplicates,
        },
        "unexpected_columns": sorted(unexpected_columns),
        "records": records,
    }


@router.post("/confirm")
async def confirm_candidates_import(
    payload: CandidateImportRequest,
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):
    # Step 1: Authenticate recruiter
    db, user_id = get_authenticated_db(authorization, current_user)

    # Step 2: Verify selected job belongs to recruiter
    job_response = (
        db.table("jobs")
        .select("id")
        .eq("id", str(payload.job_id))
        .eq("created_by", str(user_id))
        .execute()
    )

    if not job_response.data:
        raise HTTPException(status_code=404, detail="Job not found or access denied.")

    # Step 3: Execute atomic import transaction
    try:
        result = atomic_import_candidates(
            db=db, job_id=payload.job_id, candidates=payload.candidates
        )

        return result

    except Exception as error:
        print("Atomic import error:", str(error))

        raise HTTPException(
            status_code=500, detail="Unable to complete candidate import."
        )


@router.get("/history")
async def fetch_import_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):

    db, user_id = get_authenticated_db(authorization, current_user)

    result = get_import_history(db=db, user_id=user_id, page=page, page_size=page_size)

    return {"message": "Import history retrieved successfully.", **result}


@router.get("/history/{batch_id}")
async def fetch_import_batch(
    batch_id: UUID,
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):

    db, user_id = get_authenticated_db(authorization, current_user)

    batch = get_import_batch_by_id(db=db, batch_id=batch_id, user_id=user_id)

    if not batch:
        raise HTTPException(status_code=404, detail="Import batch not found.")

    return {"message": "Import batch retrieved successfully.", "data": batch}
