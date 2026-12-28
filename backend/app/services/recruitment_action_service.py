from fastapi import HTTPException, status

from app.schemas.recruitment_action import (
    CandidateStageActionIntent,
)


def create_candidate_stage_proposal(
    db,
    action: CandidateStageActionIntent,
    user_id: str,
):
    """
    Creates a pending candidate-stage update proposal.

    Does not modify the candidate record.
    """

    try:
        # 1. The recruiter can identify a candidate by name or by email
        search_value = action.candidate_name.strip()
        column = "email" if "@" in search_value else "full_name"

        response = (
            db.table("candidates")
            .select("id, full_name, email, current_stage")
            .eq("created_by", user_id)
            # "_" is a wildcard in ilike, so escape it (common in emails)
            .ilike(column, search_value.replace("_", r"\_"))
            .execute()
        )

        candidates = response.data or []

        # 2. Candidate not found
        if not candidates:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Candidate not found in your recruitment records.",
            )

        # 3. Handle duplicate names
        if len(candidates) > 1:
            options = "; ".join(
                f"{c['full_name']} - {c.get('email') or 'no email'} "
                f"(stage: {c.get('current_stage') or 'applied'})"
                for c in candidates
            )
            stage = action.target_stage.replace("_", " ")

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    f"More than one candidate matches: {options}. "
                    "Send the command again with the email, "
                    f"for example: Move <email> to {stage}."
                ),
            )

        candidate = candidates[0]

        candidate_id = candidate["id"]
        candidate_name = candidate["full_name"]
        current_stage = candidate.get("current_stage") or "applied"

        target_stage = action.target_stage

        # 4. Check whether requested stage is already assigned
        if current_stage == target_stage:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"{candidate_name} is already in the " f"{target_stage} stage."
                ),
            )

        # 5. Check for an existing pending proposal
        existing = (
            db.table("pending_actions")
            .select("id")
            .eq("candidate_id", candidate_id)
            .eq("proposed_by", user_id)
            .eq("action_type", "update_candidate_stage")
            .eq("status", "pending")
            .execute()
        )

        if existing.data:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    "A pending stage-change proposal already exists "
                    "for this candidate. Review it before creating another."
                ),
            )

        # 6. Prepare pending action
        pending_action = {
            "candidate_id": candidate_id,
            "action_type": "update_candidate_stage",
            "old_value": {"current_stage": current_stage},
            "new_value": {"current_stage": target_stage},
            "status": "pending",
            "proposed_by": user_id,
        }

        # 7. Insert proposal into Supabase
        result = db.table("pending_actions").insert(pending_action).execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create action proposal.",
            )

        return {
            "success": True,
            "message": "Recruitment action proposed successfully.",
            "candidate": {
                "id": candidate_id,
                "name": candidate_name,
            },
            "proposal": result.data[0],
        }

    except HTTPException:
        raise
    except Exception as e:
        print("RECRUITMENT ACTION ERROR:", repr(e))
        raise HTTPException(
            status_code=500,
            detail=f"Unable to create recruitment action proposal: {str(e)}",
        )
