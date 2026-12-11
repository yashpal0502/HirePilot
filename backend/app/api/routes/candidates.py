from fastapi import APIRouter, Depends, Header, HTTPException

from app.schemas.candidate import CandidateCreate, CandidateUpdate
from app.services.candidate_service import (
    create_candidate,
    get_all_candidates,
    get_candidate_by_id,
    update_candidate,
    delete_candidate,
)

from app.core.dependencies import get_current_user
from app.core.supabase import get_user_supabase

router = APIRouter(prefix="/api/candidates", tags=["Candidates"])


def get_authenticated_db(authorization: str, current_user):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ", 1)[1]

    if not token:
        raise HTTPException(status_code=401, detail="Missing authentication token")

    db = get_user_supabase(token)

    return db, current_user.id


@router.post("/")
def create_candidate_route(
    candidate_data: CandidateCreate,
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):
    db, user_id = get_authenticated_db(authorization, current_user)

    return create_candidate(db, candidate_data, user_id)


@router.get("/")
def get_candidates_route(
    authorization: str = Header(...), current_user=Depends(get_current_user)
):
    db, user_id = get_authenticated_db(authorization, current_user)

    return get_all_candidates(db, user_id)


@router.get("/{candidate_id}")
def get_candidate_route(
    candidate_id: str,
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):
    db, user_id = get_authenticated_db(authorization, current_user)

    return get_candidate_by_id(db, candidate_id, user_id)


@router.patch("/{candidate_id}")
def update_candidate_route(
    candidate_id: str,
    candidate_data: CandidateUpdate,
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):
    db, user_id = get_authenticated_db(authorization, current_user)

    return update_candidate(db, candidate_id, candidate_data, user_id)


@router.delete("/{candidate_id}")
def delete_candidate_route(
    candidate_id: str,
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):
    db, user_id = get_authenticated_db(authorization, current_user)

    return delete_candidate(db, candidate_id, user_id)
