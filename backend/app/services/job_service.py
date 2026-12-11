# Execute database operations

from fastapi import HTTPException
from app.schemas.job import JobCreate, JobUpdate


def create_job(db, job_data: JobCreate, user_id: str):
    try:
        # Convert Pydantic model into a dictionary
        job = job_data.model_dump()

        job["created_by"] = user_id

        response = db.table("jobs").insert(job).execute()

        if not response.data:
            raise HTTPException(status_code=400, detail="Failed to create job")

        return response.data[0]

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500, detail=f"Job creation failed: {str(error)}"
        )


def get_all_jobs(db, user_id: str):
    try:
        response = (
            db.table("jobs")
            .select("*")
            .eq("created_by", user_id)
            .order("created_at", desc=True)
            .execute()
        )

        return response.data

    except Exception as error:
        raise HTTPException(
            status_code=500, detail=f"Failed to fetch jobs: {str(error)}"
        )


def get_job_by_id(db, job_id: str, user_id: str):
    try:
        response = (
            db.table("jobs")
            .select("*")
            .eq("id", job_id)
            .eq("created_by", user_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(status_code=404, detail="Job not found")

        return response.data[0]

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500, detail=f"Failed to fetch job: {str(error)}"
        )


def update_job(db, job_id: str, job_data: JobUpdate, user_id: str):
    try:
        # Get only fields supplied by the recruiter
        update_data = job_data.model_dump(exclude_unset=True)

        if not update_data:
            raise HTTPException(status_code=400, detail="No fields provided for update")

        # Prevent explicit null values for these fields
        if any(value is None for value in update_data.values()):
            raise HTTPException(status_code=400, detail="Job fields cannot be null")

        response = (
            db.table("jobs")
            .update(update_data)
            .eq("id", job_id)
            .eq("created_by", user_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(status_code=404, detail="Job not found")

        return response.data[0]

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Job update failed: {str(error)}")


def delete_job(db, job_id: str, user_id: str):
    try:
        response = (
            db.table("jobs")
            .delete()
            .eq("id", job_id)
            .eq("created_by", user_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(status_code=404, detail="Job not found")

        return {"message": "Job deleted successfully", "deleted_job": response.data[0]}

    except HTTPException:
        raise

    except Exception as error:
        error_code = getattr(error, "code", None)
        error_message = str(error).lower()

        if (
            error_code == "23503"
            or "foreign key constraint" in error_message
            or "violates foreign key" in error_message
        ):
            raise HTTPException(
                status_code=409,
                detail=(
                    "This job cannot be deleted because candidates "
                    "are associated with it. Remove or reassign the "
                    "candidates before deleting this job."
                ),
            )

        raise HTTPException(
            status_code=500, detail=f"Job deletion failed: {str(error)}"
        )
