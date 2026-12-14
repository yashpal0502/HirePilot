def get_import_history(db, user_id, page=1, page_size=10):
    # Step 1: Get total count
    count_response = (
        db.table("import_batches")
        .select("id", count="exact")
        .eq("user_id", str(user_id))
        .execute()
    )

    total = count_response.count or 0

    total_pages = (total + page_size - 1) // page_size if total > 0 else 0

    # Step 2: Return empty results for unavailable pages
    if page > total_pages:
        return {
            "data": [],
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages,
        }

    # Step 3: Calculate pagination
    offset = (page - 1) * page_size

    # Step 4: Fetch records
    response = (
        db.table("import_batches")
        .select("*, jobs(id, title, department)")
        .eq("user_id", str(user_id))
        .order("created_at", desc=True)
        .range(offset, offset + page_size - 1)
        .execute()
    )

    return {
        "data": response.data or [],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


def get_import_batch_by_id(db, batch_id, user_id):
    response = (
        db.table("import_batches")
        .select("*, jobs(id, title, department)")
        .eq("id", str(batch_id))
        .eq("user_id", str(user_id))
        .execute()
    )

    if not response.data:
        return None

    return response.data[0]
