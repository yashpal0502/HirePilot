import asyncio
from unittest.mock import MagicMock

import pytest
from fastapi import HTTPException

from app.ai.graph import nodes
from app.ai.query_classifier import QueryClassifier
from app.schemas.recruitment_action import CandidateStageActionIntent
from app.services.recruitment_action_service import create_candidate_stage_proposal


def test_duplicate_names_list_the_emails():
    db = MagicMock()
    query = db.table.return_value.select.return_value.eq.return_value
    query.ilike.return_value.execute.return_value.data = [
        {"id": "1", "full_name": "Rahul Sharma", "email": "rahul1@test.com"},
        {"id": "2", "full_name": "Rahul Sharma", "email": "rahul2@test.com"},
    ]
    action = CandidateStageActionIntent(
        action_type="update_candidate_stage",
        candidate_name="Rahul Sharma",
        target_stage="interview",
    )

    with pytest.raises(HTTPException) as error:
        create_candidate_stage_proposal(db=db, action=action, user_id="u")

    assert error.value.status_code == 409
    assert "rahul1@test.com" in error.value.detail
    assert "rahul2@test.com" in error.value.detail


def test_email_is_copied_from_the_question(monkeypatch):
    async def fake_parse(question):
        return {"success": True, "is_action": True, "candidate_name": "Rahul"}

    monkeypatch.setattr(nodes.recruitment_action_parser, "parse", fake_parse)

    result = asyncio.run(
        nodes.parse_action({"question": "Move rahul_s@test.com to interview."})
    )

    assert result["action"]["candidate_name"] == "rahul_s@test.com"


@pytest.mark.parametrize(
    "question",
    ["Move rahul1@test.com to interview", "Reject rahul1@test.com."],
)
def test_email_commands_are_recruitment(question):
    assert QueryClassifier().match_rules(question) == "recruitment"
