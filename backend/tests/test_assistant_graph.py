"""
Tests for the assistant graph. Ollama and Supabase are replaced by fakes.

Run from the backend folder:  python -m pytest tests
"""

import asyncio

import pytest
from fastapi import HTTPException

from app.ai.graph import nodes
from app.ai.graph.workflow import assistant_graph

CONFIG = {"configurable": {"db": object(), "user_id": "user-1"}}
NOT_ACTION = {"success": True, "is_action": False}


def fake_async(value):
    async def function(*args, **kwargs):
        return value

    return function


def ask(question="test question"):
    state = asyncio.run(assistant_graph.ainvoke({"question": question}, CONFIG))
    return state["response"]


def set_intent(monkeypatch, intent):
    monkeypatch.setattr(nodes.query_classifier, "classify", fake_async(intent))


def test_hr_policy(monkeypatch):
    set_intent(monkeypatch, "hr_policy")
    rag_result = {"answer": "30 days", "sources": [{"source": "a.pdf", "page": 1}]}
    monkeypatch.setattr(nodes.rag_service, "ask_question", fake_async(rag_result))

    response = ask()

    assert response["intent"] == "hr_policy"
    assert response["answer"] == "30 days"
    assert response["sources"] == rag_result["sources"]


def test_general(monkeypatch):
    set_intent(monkeypatch, "general")
    monkeypatch.setattr(nodes.llm_service, "generate_response", fake_async("Hello"))

    response = ask()

    assert response["intent"] == "general"
    assert response["answer"] == "Hello"


def test_data_question(monkeypatch):
    set_intent(monkeypatch, "recruitment")
    monkeypatch.setattr(
        nodes.recruitment_action_parser, "parse", fake_async(NOT_ACTION)
    )
    parsed = {"success": True, "query_type": "count_candidates", "parameters": {}}
    monkeypatch.setattr(nodes.query_parser, "parse", fake_async(parsed))
    monkeypatch.setattr(
        nodes.RecruitmentQueryService, "count_candidates", lambda self: {"value": 5}
    )

    response = ask()

    assert response["query_type"] == "count_candidates"
    assert response["data"] == {"value": 5}


def test_question_not_understood(monkeypatch):
    set_intent(monkeypatch, "recruitment")
    monkeypatch.setattr(
        nodes.recruitment_action_parser, "parse", fake_async(NOT_ACTION)
    )
    parsed = {"success": False, "error": "Unsupported query type."}
    monkeypatch.setattr(nodes.query_parser, "parse", fake_async(parsed))

    response = ask()

    assert response["success"] is False
    assert response["error"] == "Unsupported query type."


ACTION = {
    "success": True,
    "is_action": True,
    "action_type": "update_candidate_stage",
    "candidate_name": "Rahul Sharma",
    "target_stage": "technical_interview",
}


def test_action_creates_proposal(monkeypatch):
    set_intent(monkeypatch, "recruitment")
    monkeypatch.setattr(nodes.recruitment_action_parser, "parse", fake_async(ACTION))
    monkeypatch.setattr(
        nodes,
        "create_candidate_stage_proposal",
        lambda **kwargs: {
            "candidate": {"id": "c1", "name": "Rahul Sharma"},
            "proposal": {"id": "p1", "status": "pending"},
        },
    )

    response = ask()

    assert response["intent"] == "recruitment_action"
    assert response["action"]["id"] == "p1"
    assert "technical interview" in response["answer"]


def test_service_errors_still_reach_the_route(monkeypatch):
    set_intent(monkeypatch, "recruitment")
    monkeypatch.setattr(nodes.recruitment_action_parser, "parse", fake_async(ACTION))

    def not_found(**kwargs):
        raise HTTPException(status_code=404, detail="Candidate not found.")

    monkeypatch.setattr(nodes, "create_candidate_stage_proposal", not_found)

    with pytest.raises(HTTPException) as error:
        ask()

    assert error.value.status_code == 404
