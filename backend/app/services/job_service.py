# Execute database operations

from fastapi import HTTPException
from app.schemas.job import JobCreate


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
