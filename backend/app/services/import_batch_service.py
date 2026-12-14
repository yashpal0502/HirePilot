def create_import_batch(db, user_id, job_id, filename, total_records):
    batch_data = {
        "user_id": str(user_id),
        "job_id": str(job_id),
        "filename": filename,
        "total_records": total_records,
        "status": "processing",
    }

    response = db.table("import_batches").insert(batch_data).execute()

    return response.data[0]


def update_import_batch(db, batch_id, user_id, imported_records, failed_records):
    if imported_records == 0 and failed_records > 0:
        status = "failed"

    elif failed_records > 0:
        status = "completed_with_errors"

    else:
        status = "completed"

    update_data = {
        "imported_records": imported_records,
        "failed_records": failed_records,
        "status": status,
    }

    response = (
        db.table("import_batches")
        .update(update_data)
        .eq("id", str(batch_id))
        .eq("user_id", str(user_id))
        .execute()
    )

    return response.data[0] if response.data else None
