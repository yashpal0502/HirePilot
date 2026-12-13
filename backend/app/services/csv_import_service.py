def import_candidates(db, candidates, job_id, user_id):

    imported_candidates = []
    errors = []

    for index, candidate in enumerate(candidates):

        candidate_data = candidate.model_dump(mode="json")

        candidate_data["job_id"] = str(job_id)
        candidate_data["created_by"] = str(user_id)

        try:
            response = db.table("candidates").insert(candidate_data).execute()

            if response.data:
                imported_candidates.extend(response.data)
            else:
                errors.append(
                    {
                        "record": index + 1,
                        "email": candidate.email,
                        "error": "Candidate could not be inserted.",
                    }
                )

        except Exception as error:

            error_message = str(error).lower()

            if "duplicate" in error_message or "unique" in error_message:
                message = "Candidate with this email already exists."

            else:
                message = "Database insertion failed."

            errors.append(
                {"record": index + 1, "email": candidate.email, "error": message}
            )

    return imported_candidates, errors
