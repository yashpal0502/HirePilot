from app.schemas.recruitment_action import (
    CandidateStageActionIntent,
    RecruitmentActionRequest,
)

# Test 1: Valid action
action = CandidateStageActionIntent(
    action_type="update_candidate_stage",
    candidate_name="Rahul Sharma",
    target_stage="interview",
)

print("Valid action:", action.model_dump())


# Test 2: Invalid stage
try:
    CandidateStageActionIntent(
        action_type="update_candidate_stage",
        candidate_name="Rahul Sharma",
        target_stage="unknown",
    )

except Exception as error:
    print("Invalid stage rejected successfully")


# Test 3: Valid natural language request
request = RecruitmentActionRequest(message="Move Rahul Sharma to the interview stage.")

print("Request:", request.model_dump())
