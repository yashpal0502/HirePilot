# Receive HTTP requests

from fastapi import APIRouter, Depends, Header, HTTPException

from app.core.dependencies import get_current_user
from app.core.supabase import get_user_supabase
from app.schemas.job import JobCreate
from app.services.job_service import create_job

router = APIRouter(prefix="/api/jobs", tags=["Jobs"])


@router.post("/")
def create_job_endpoint(
    job_data: JobCreate,
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ", 1)[1]

    db = get_user_supabase(token)

    return create_job(db=db, job_data=job_data, user_id=current_user.id)
