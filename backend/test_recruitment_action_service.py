from unittest.mock import MagicMock

from app.services.recruitment_action_service import (
    create_candidate_stage_proposal,
)

from app.schemas.recruitment_action import (
    CandidateStageActionIntent,
)


def test_create_proposal():

    db = MagicMock()

    # Mock candidate lookup
    db.table.return_value.select.return_value.eq.return_value.ilike.return_value.execute.return_value.data = [
        {
            "id": "candidate-123",
            "full_name": "Rahul Sharma",
            "current_stage": "screening",
        }
    ]

    # Mock existing pending proposal lookup
    existing_query = (
        db.table.return_value.select.return_value.eq.return_value.eq.return_value.eq.return_value.eq.return_value
    )

    existing_query.execute.return_value.data = []

    # Mock insertion
    db.table.return_value.insert.return_value.execute.return_value.data = [
        {
            "id": "action-123",
            "candidate_id": "candidate-123",
            "action_type": "update_candidate_stage",
            "old_value": {"current_stage": "screening"},
            "new_value": {"current_stage": "interview"},
            "status": "pending",
        }
    ]

    action = CandidateStageActionIntent(
        action_type="update_candidate_stage",
        candidate_name="Rahul Sharma",
        target_stage="interview",
    )

    result = create_candidate_stage_proposal(
        db=db,
        action=action,
        user_id="user-123",
    )

    assert result["success"] is True
    assert result["candidate"]["name"] == "Rahul Sharma"
    assert result["proposal"]["status"] == "pending"

    print("Proposal creation test passed!")


if __name__ == "__main__":
    test_create_proposal()
