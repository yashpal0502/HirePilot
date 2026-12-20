from uuid import UUID
from fastapi import APIRouter, Depends, Header, HTTPException
from app.core.dependencies import get_current_user
from app.core.supabase import get_user_supabase
from app.schemas.recruitment_action import CandidateStageActionIntent
from app.services.recruitment_action_service import create_candidate_stage_proposal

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


@router.get("/pending")
def get_pending_actions(
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):
    db, user_id = get_authenticated_db(authorization, current_user)

    try:
        response = (
            db.table("pending_actions")
            .select("*")
            .eq("proposed_by", user_id)
            .eq("status", "pending")
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "success": True,
            "count": len(response.data or []),
            "actions": response.data or [],
        }

    except Exception:
        raise HTTPException(
            status_code=500, detail="Unable to fetch pending recruitment actions."
        )


@router.post("/{action_id}/approve")
def approve_recruitment_action(
    action_id: UUID,
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):
    db, user_id = get_authenticated_db(authorization, current_user)

    try:
        response = db.rpc(
            "execute_candidate_stage_action", {"p_action_id": str(action_id)}
        ).execute()

        return response.data

    except Exception as e:
        error_message = str(e)

        if "not found" in error_message.lower():
            raise HTTPException(404, detail="Proposal not found.")

        if "not authorized" in error_message.lower():
            raise HTTPException(403, detail="You cannot approve this proposal.")

        if "already been processed" in error_message.lower():
            raise HTTPException(409, detail="This proposal has already been processed.")

        if "stage has changed" in error_message.lower():
            raise HTTPException(
                409, detail="Candidate stage has changed. Create a new proposal."
            )

        raise HTTPException(
            status_code=500, detail="Unable to execute recruitment action."
        )


@router.post("/{action_id}/reject")
def reject_recruitment_action(
    action_id: UUID,
    authorization: str = Header(...),
    current_user=Depends(get_current_user),
):
    db, user_id = get_authenticated_db(authorization, current_user)

    try:
        response = db.rpc(
            "reject_candidate_stage_action", {"p_action_id": str(action_id)}
        ).execute()

        return response.data

    except Exception as e:
        error_message = str(e)

        if "not found" in error_message.lower():
            raise HTTPException(404, detail="Proposal not found.")

        if "not authorized" in error_message.lower():
            raise HTTPException(403, detail="You cannot reject this proposal.")

        if "already been processed" in error_message.lower():
            raise HTTPException(409, detail="This proposal has already been processed.")

        raise HTTPException(
            status_code=500, detail="Unable to reject recruitment action."
        )
