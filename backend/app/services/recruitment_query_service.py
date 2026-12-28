from fastapi import HTTPException


class RecruitmentQueryService:

    def __init__(self, db, user_id: str):
        self.db = db
        self.user_id = str(user_id)

    # ---------------------------------------
    # 1. Count Total Candidates
    # ---------------------------------------

    def count_candidates(self):

        try:
            response = (
                self.db.table("candidates")
                .select("id", count="exact", head=True)
                .eq("created_by", self.user_id)
                .execute()
            )

            return {"metric": "total_candidates", "value": response.count or 0}

        except Exception as error:
            raise HTTPException(status_code=500, detail="Unable to count candidates.")

    # ---------------------------------------
    # 2. Count Candidates by Stage
    # ---------------------------------------

    def count_candidates_by_stage(self, stage: str):

        allowed_stages = {
            "applied",
            "screening",
            "interview",
            "technical_interview",
            "hr_interview",
            "selected",
            "rejected",
        }

        if stage not in allowed_stages:
            raise HTTPException(status_code=400, detail="Invalid recruitment stage.")

        try:
            response = (
                self.db.table("candidates")
                .select("id", count="exact", head=True)
                .eq("created_by", self.user_id)
                .eq("current_stage", stage)
                .execute()
            )

            return {
                "metric": "candidates_by_stage",
                "stage": stage,
                "value": response.count or 0,
            }

        except Exception:
            raise HTTPException(
                status_code=500, detail="Unable to count candidates by stage."
            )

    # ---------------------------------------
    # 3. Get Open Jobs
    # ---------------------------------------

    def get_open_jobs(self):

        try:
            response = (
                self.db.table("jobs")
                .select("id, title, department, location, status, created_at")
                .eq("created_by", self.user_id)
                .eq("status", "open")
                .order("created_at", desc=True)
                .limit(100)
                .execute()
            )

            return {
                "metric": "open_jobs",
                "total": len(response.data),
                "jobs": response.data,
            }

        except Exception:
            raise HTTPException(status_code=500, detail="Unable to retrieve open jobs.")

    def find_jobs(self, title_or_id: str):

        try:
            response = (
                self.db.table("jobs")
                .select("id, title, department, location, status")
                .eq("created_by", self.user_id)
                .execute()
            )

        except Exception:
            raise HTTPException(status_code=500, detail="Unable to search jobs.")

        jobs = response.data or []
        wanted = title_or_id.strip().lower()

        # "Data Analyst role" -> "data analyst"
        for word in (" role", " job", " position"):
            wanted = wanted.removesuffix(word)

        # Best case: the ID or the full title matches
        exact = [
            job
            for job in jobs
            if str(job["id"]).lower() == wanted
            or job["title"].strip().lower() == wanted
        ]

        if exact:
            return exact

        # Otherwise accept part of a title, such as "analyst"
        return [job for job in jobs if wanted in job["title"].lower()]

    def search_candidates(self, skill=None, stage=None, max_notice_days=None):

        try:
            query = (
                self.db.table("candidates")
                .select("full_name, skills, current_stage, notice_period_days")
                .eq("created_by", self.user_id)
            )

            if stage:
                query = query.eq("current_stage", stage)

            # "is not None" because 0 days (immediate joiner) is valid
            if max_notice_days is not None:
                query = query.lte("notice_period_days", max_notice_days)

            candidates = query.execute().data or []

        except Exception:
            raise HTTPException(status_code=500, detail="Unable to search candidates.")

        # Match the skill here so that "python" also finds "Python"
        if skill:
            candidates = [
                c
                for c in candidates
                if skill.lower() in [s.lower() for s in c.get("skills") or []]
            ]

        return candidates

    # ---------------------------------------
    # 4. Find Candidates by Skill
    # ---------------------------------------

    def find_candidates_by_skill(self, skill: str):

        if not skill or not skill.strip():
            raise HTTPException(status_code=400, detail="Skill cannot be empty.")

        try:
            response = (
                self.db.table("candidates")
                .select("id, full_name, email, skills, experience, current_stage")
                .eq("created_by", self.user_id)
                .contains("skills", [skill.strip()])
                .limit(100)
                .execute()
            )

            return {
                "metric": "candidates_by_skill",
                "skill": skill.strip(),
                "total": len(response.data),
                "candidates": response.data,
            }

        except Exception:
            raise HTTPException(
                status_code=500, detail="Unable to search candidates by skill."
            )

    # ---------------------------------------
    # 5. Get Candidates for a Specific Job
    # ---------------------------------------

    def get_candidates_for_job(self, job_id: str):

        try:

            # First verify that the job belongs to
            # the authenticated recruiter.

            job_response = (
                self.db.table("jobs")
                .select("id, title")
                .eq("id", job_id)
                .eq("created_by", self.user_id)
                .execute()
            )

            if not job_response.data:
                raise HTTPException(status_code=404, detail="Job not found.")

            job = job_response.data[0]

            # Retrieve candidates belonging to this job.

            candidates_response = (
                self.db.table("candidates")
                .select("id, full_name, email, experience, skills, current_stage")
                .eq("job_id", job_id)
                .eq("created_by", self.user_id)
                .limit(200)
                .execute()
            )

            return {
                "metric": "candidates_for_job",
                "job": job,
                "total": len(candidates_response.data),
                "candidates": candidates_response.data,
            }

        except HTTPException:
            raise

        except Exception:
            raise HTTPException(
                status_code=500, detail="Unable to retrieve job candidates."
            )
