from fastapi import APIRouter, Depends, Header, HTTPException

from app.core.dependencies import get_current_user
from app.core.supabase import get_user_supabase

from app.schemas.recruitment_action import (
    CandidateStageActionIntent,
)

from app.services.recruitment_action_service import (
    create_candidate_stage_proposal,
)

router = APIRouter(
    prefix="/api/recruitment-actions",
    tags=["Recruitment Actions"],
)


def get_authenticated_db(authorization: str, current_user):

    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Invalid authorization header.",
        )

    token = authorization.split(" ", 1)[1]

    return get_user_supabase(token), str(current_user.id)


@router.post("/propose")
def propose_recruitment_action(
    action: CandidateStageActionIntent,
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):

    db, user_id = get_authenticated_db(
        authorization,
        current_user,
    )

    return create_candidate_stage_proposal(
        db=db,
        action=action,
        user_id=user_id,
    )
