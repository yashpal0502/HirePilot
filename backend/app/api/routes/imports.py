from fastapi import APIRouter, UploadFile, File, HTTPException
from pathlib import Path
import pandas as pd
from io import BytesIO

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
