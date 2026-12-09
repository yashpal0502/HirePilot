# Receive HTTP requests

from fastapi import APIRouter, Depends, Header, HTTPException
from uuid import UUID

from app.core.dependencies import get_current_user
from app.core.supabase import get_user_supabase
from app.schemas.job import JobCreate, JobUpdate
from app.services.job_service import (
    create_job,
    get_all_jobs,
    get_job_by_id,
    update_job,
    delete_job,
)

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


@router.get("/")
def get_jobs_endpoint(
    authorization: str = Header(...), current_user=Depends(get_current_user)
):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ", 1)[1]

    db = get_user_supabase(token)

    return get_all_jobs(db=db, user_id=current_user.id)


@router.get("/{job_id}")
def get_job_endpoint(
    job_id: UUID,
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ", 1)[1]

    db = get_user_supabase(token)

    return get_job_by_id(db=db, job_id=str(job_id), user_id=current_user.id)


@router.patch("/{job_id}")
def update_job_endpoint(
    job_id: UUID,
    job_data: JobUpdate,
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ", 1)[1]

    db = get_user_supabase(token)

    return update_job(
        db=db, job_id=str(job_id), job_data=job_data, user_id=current_user.id
    )


@router.delete("/{job_id}")
def delete_job_endpoint(
    job_id: UUID,
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ", 1)[1]

    db = get_user_supabase(token)

    return delete_job(db=db, job_id=str(job_id), user_id=current_user.id)
