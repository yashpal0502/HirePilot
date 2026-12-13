from app.schemas.import_schema import CandidateImportItem


def import_candidates(db, candidates, job_id, user_id):

    records = []

    for candidate in candidates:
        candidate_data = candidate.model_dump(mode="json")

        candidate_data["job_id"] = str(job_id)
        candidate_data["created_by"] = str(user_id)

        records.append(candidate_data)

    if not records:
        return []

    try:
        response = db.table("candidates").insert(records).execute()

        return response.data

    except Exception as error:
        error_message = str(error).lower()

        if (
            "unique_candidate_email_per_recruiter" in error_message
            or "duplicate key" in error_message
        ):
            raise ValueError("One or more candidates already exist.") from error

        raise