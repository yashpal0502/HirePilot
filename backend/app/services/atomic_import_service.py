def atomic_import_candidates(db, job_id, candidates):

    candidate_records = [candidate.model_dump(mode="json") for candidate in candidates]

    response = db.rpc(
        "import_candidates_atomic",
        {"p_job_id": str(job_id), "p_candidates": candidate_records},
    ).execute()

    return response.data
