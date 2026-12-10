from fastapi import APIRouter, Depends, Header, HTTPException

from app.core.dependencies import get_current_user
from app.core.supabase import get_user_supabase

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


def get_count(db, table, user_id):
    response = (
        db.table(table)
        .select("id", count="exact", head=True)
        .eq("created_by", str(user_id))
        .execute()
    )

    return response.count or 0


@router.get("/stats")
def get_dashboard_stats(
    authorization: str = Header(...), current_user=Depends(get_current_user)
):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ", 1)[1]

    db = get_user_supabase(token)

    user_id = current_user.id

    # Job statistics
    total_jobs = get_count(db, "jobs", user_id)

    active_jobs_response = (
        db.table("jobs")
        .select("id", count="exact", head=True)
        .eq("created_by", str(user_id))
        .eq("status", "open")
        .execute()
    )

    active_jobs = active_jobs_response.count or 0

    # Candidate statistics
    total_candidates = get_count(db, "candidates", user_id)

    screening_response = (
        db.table("candidates")
        .select("id", count="exact", head=True)
        .eq("created_by", str(user_id))
        .eq("current_stage", "screening")
        .execute()
    )

    in_screening = screening_response.count or 0

    interview_response = (
        db.table("candidates")
        .select("id", count="exact", head=True)
        .eq("created_by", str(user_id))
        .in_("current_stage", ["interview", "technical_interview", "hr_interview"])
        .execute()
    )

    in_interview = interview_response.count or 0

    selected_response = (
        db.table("candidates")
        .select("id", count="exact", head=True)
        .eq("created_by", str(user_id))
        .eq("current_stage", "selected")
        .execute()
    )

    selected = selected_response.count or 0

    return {
        "total_jobs": total_jobs,
        "active_jobs": active_jobs,
        "total_candidates": total_candidates,
        "in_screening": in_screening,
        "in_interview": in_interview,
        "selected": selected,
    }
