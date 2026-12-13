from fastapi import APIRouter, UploadFile, File, HTTPException
from pathlib import Path

router = APIRouter(prefix="/api/imports", tags=["Candidate Import"])

MAX_FILE_SIZE = 5 * 1024 * 1024


@router.post("/upload")
async def upload_candidates_csv(file: UploadFile = File(...)):
    if Path(file.filename).suffix.lower() != ".csv":
        raise HTTPException(status_code=400, detail="Only CSV files are allowed.")

    content = await file.read()

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="CSV file must not exceed 5 MB.")

    if not content:
        raise HTTPException(status_code=400, detail="Uploaded CSV file is empty.")

    return {
        "message": "CSV uploaded successfully.",
        "filename": file.filename,
        "size_bytes": len(content),
    }
