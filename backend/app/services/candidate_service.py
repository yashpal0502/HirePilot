from fastapi import HTTPException
from app.schemas.candidate import CandidateCreate, CandidateUpdate


def create_candidate(db, candidate_data: CandidateCreate, user_id: str):
    try:
        candidate = candidate_data.model_dump(mode="json")
        candidate["created_by"] = user_id

        response = db.table("candidates").insert(candidate).execute()

        if not response.data:
            raise HTTPException(status_code=400, detail="Failed to create candidate")

        return response.data[0]

    except HTTPException:
        raise

    except Exception as error:
        error_code = getattr(error, "code", None)

        if error_code == "23503":
            raise HTTPException(
                status_code=400,
                detail="The selected job does not exist or is unavailable.",
            )

        if error_code == "23505":
            raise HTTPException(
                status_code=409, detail="A candidate with this email already exists."
            )

        raise HTTPException(
            status_code=500, detail=f"Candidate creation failed: {str(error)}"
        )


def get_all_candidates(db, user_id: str):
    try:
        response = (
            db.table("candidates")
            .select("*, jobs(id, title, department, location)")
            .eq("created_by", user_id)
            .order("created_at", desc=True)
            .execute()
        )

        return response.data

    except Exception as error:
        raise HTTPException(
            status_code=500, detail=f"Failed to fetch candidates: {str(error)}"
        )


def get_candidate_by_id(db, candidate_id: str, user_id: str):
    try:
        response = (
            db.table("candidates")
            .select("*, jobs(id, title, department, location)")
            .eq("id", candidate_id)
            .eq("created_by", user_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(status_code=404, detail="Candidate not found")

        return response.data[0]

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500, detail=f"Failed to fetch candidate: {str(error)}"
        )


def update_candidate(
    db, candidate_id: str, candidate_data: CandidateUpdate, user_id: str
):
    try:
        update_data = candidate_data.model_dump(exclude_unset=True, mode="json")

        if not update_data:
            raise HTTPException(status_code=400, detail="No fields provided for update")

        if any(value is None for value in update_data.values()):
            raise HTTPException(
                status_code=400, detail="Candidate fields cannot be null"
            )

        response = (
            db.table("candidates")
            .update(update_data)
            .eq("id", candidate_id)
            .eq("created_by", user_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(status_code=404, detail="Candidate not found")

        return response.data[0]

    except HTTPException:
        raise

    except Exception as error:
        error_code = getattr(error, "code", None)

        if error_code == "23503":
            raise HTTPException(
                status_code=400,
                detail="The selected job does not exist or is unavailable.",
            )

        if error_code == "23505":
            raise HTTPException(
                status_code=409, detail="A candidate with this email already exists."
            )

        raise HTTPException(
            status_code=500, detail=f"Candidate update failed: {str(error)}"
        )


def delete_candidate(db, candidate_id: str, user_id: str):
    try:
        response = (
            db.table("candidates")
            .delete()
            .eq("id", candidate_id)
            .eq("created_by", user_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(status_code=404, detail="Candidate not found")

        return {
            "message": "Candidate deleted successfully",
            "deleted_candidate": response.data[0],
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500, detail=f"Candidate deletion failed: {str(error)}"
        )
