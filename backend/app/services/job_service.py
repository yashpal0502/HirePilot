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
