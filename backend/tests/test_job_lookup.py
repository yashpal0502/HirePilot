import asyncio

from app.ai.graph import nodes
from app.ai.graph.workflow import assistant_graph

CONFIG = {"configurable": {"db": object(), "user_id": "user-1"}}


def fake_async(value):
    async def function(*args, **kwargs):
        return value

    return function


def ask_for_job(monkeypatch, matching_jobs):
    parsed = {
        "success": True,
        "query_type": "get_candidates_for_job",
        "parameters": {"job_title": "Data Analyst"},
    }
    monkeypatch.setattr(nodes.query_classifier, "classify", fake_async("recruitment"))
    monkeypatch.setattr(
        nodes.recruitment_action_parser,
        "parse",
        fake_async({"success": True, "is_action": False}),
    )
    monkeypatch.setattr(nodes.query_parser, "parse", fake_async(parsed))
    monkeypatch.setattr(
        nodes.RecruitmentQueryService,
        "find_jobs",
        lambda self, title: matching_jobs,
    )
    monkeypatch.setattr(
        nodes.RecruitmentQueryService,
        "get_candidates_for_job",
        lambda self, job_id: {"job_id": job_id},
    )

    state = asyncio.run(assistant_graph.ainvoke({"question": "test"}, CONFIG))
    return state["response"]


def test_one_match_returns_candidates(monkeypatch):
    response = ask_for_job(monkeypatch, [{"id": "j1", "title": "Data Analyst"}])

    assert response["success"] is True
    assert response["data"] == {"job_id": "j1"}


def test_no_match(monkeypatch):
    response = ask_for_job(monkeypatch, [])

    assert response["success"] is False
    assert "couldn't find" in response["error"]


def test_many_matches(monkeypatch):
    jobs = [
        {"id": "j1", "title": "Data Analyst", "location": "Pune"},
        {"id": "j2", "title": "Data Analyst", "location": "Delhi"},
    ]
    response = ask_for_job(monkeypatch, jobs)

    assert response["success"] is False
    assert "Pune" in response["error"] and "Delhi" in response["error"]
