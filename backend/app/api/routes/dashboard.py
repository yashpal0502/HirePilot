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


@router.get("/recent-candidates")
def get_recent_candidates(
    authorization: str = Header(...), current_user=Depends(get_current_user)
):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ", 1)[1]
    db = get_user_supabase(token)

    response = (
        db.table("candidates")
        .select("id, full_name, email, current_stage, created_at, jobs(title)")
        .eq("created_by", str(current_user.id))
        .order("created_at", desc=True)
        .limit(5)
        .execute()
    )

    candidates = []

    for candidate in response.data:
        job = candidate.pop("jobs", None)

        candidates.append(
            {**candidate, "job_title": job["title"] if job else "Unknown Job"}
        )

    return candidates


@router.get("/active-jobs")
def get_active_jobs(
    authorization: str = Header(...), current_user=Depends(get_current_user)
):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ", 1)[1]
    db = get_user_supabase(token)

    response = (
        db.table("jobs")
        .select("id, title, department, location, status, created_at")
        .eq("created_by", str(current_user.id))
        .eq("status", "open")
        .order("created_at", desc=True)
        .limit(5)
        .execute()
    )

    jobs = []

    for job in response.data:
        candidates_response = (
            db.table("candidates")
            .select("id", count="exact", head=True)
            .eq("job_id", job["id"])
            .execute()
        )

        jobs.append({**job, "candidate_count": candidates_response.count or 0})

    return jobs
