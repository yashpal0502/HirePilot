import os

from app.core.supabase import get_user_supabase, supabase
from app.services.recruitment_query_service import RecruitmentQueryService


def main():

    print("\n=== RECRUITMENT QUERY SERVICE TEST ===\n")

    # Get the access token from environment variables.
    token = os.getenv("TEST_SUPABASE_TOKEN")

    if not token:
        raise ValueError("TEST_SUPABASE_TOKEN is missing.")

    # Verify the token and identify the recruiter.
    auth_response = supabase.auth.get_user(token)

    user = auth_response.user

    if not user:
        raise ValueError("Invalid Supabase access token.")

    user_id = str(user.id)

    # Create a user-scoped Supabase client.
    db = get_user_supabase(token)

    service = RecruitmentQueryService(db=db, user_id=user_id)

    # Test 1: Total candidates
    print("TEST 1: Total Candidates")
    print(service.count_candidates())

    # Test 2: Candidates by stage
    print("\nTEST 2: Candidates by Stage")
    print(service.count_candidates_by_stage("applied"))

    # Test 3: Open jobs
    print("\nTEST 3: Open Jobs")
    print(service.get_open_jobs())

    # Test 4: Candidates by skill
    print("\nTEST 4: Candidates by Skill")
    print(service.find_candidates_by_skill("Python"))

    # Test 5: Invalid stage
    print("\nTEST 5: Invalid Stage")

    try:
        service.count_candidates_by_stage("invalid_stage")
    except Exception as error:
        print("Expected validation error:", error)

    print("\n=== TESTING COMPLETED ===")

    print("\nTEST 6: Candidates for a Specific Job")

    job_id = "8ea41ca9-1a1b-4a54-bacd-db2e350a6918"

    result = service.get_candidates_for_job(job_id)

    print("Job:", result["job"]["title"])
    print("Total Candidates:", result["total"])

    for candidate in result["candidates"]:
        print(candidate["full_name"], candidate["current_stage"])


if __name__ == "__main__":
    main()
