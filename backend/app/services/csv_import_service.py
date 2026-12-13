from app.schemas.import_schema import CandidateImportItem


def import_candidates(db, candidates: list[CandidateImportItem], job_id, user_id):
    records = []

    for candidate in candidates:
        candidate_data = candidate.model_dump(mode="json")

        candidate_data["job_id"] = str(job_id)
        candidate_data["created_by"] = str(user_id)

        records.append(candidate_data)

    if not records:
        return []

    response = db.table("candidates").insert(records).execute()

    return response.data
