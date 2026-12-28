import asyncio
from unittest.mock import MagicMock

from app.ai.graph import nodes
from app.ai.graph.workflow import route_after_query_parser
from app.ai.query_parser import QueryParser


def test_filters_are_cleaned():
    parameters = {"skill": " Python ", "stage": "HR interview", "max_notice_days": "30"}

    valid, error = QueryParser().validate_parameters("search_candidates", parameters)

    assert valid
    assert parameters == {
        "skill": "Python",
        "stage": "hr_interview",
        "max_notice_days": 30,
    }


def test_search_needs_a_filter():
    valid, error = QueryParser().validate_parameters("search_candidates", {})

    assert not valid


def test_search_goes_to_its_own_node():
    state = {"query": {"success": True, "query_type": "search_candidates"}}

    assert route_after_query_parser(state) == "search_candidates"


def test_reply_lists_matching_candidates():
    db = MagicMock()
    query = db.table.return_value.select.return_value.eq.return_value
    query.lte.return_value.execute.return_value.data = [
        {"full_name": "Asha", "skills": ["Python"], "notice_period_days": 0},
        {"full_name": "Ravi", "skills": ["Java"], "notice_period_days": 15},
    ]
    state = {"query": {"parameters": {"skill": "python", "max_notice_days": 30}}}
    config = {"configurable": {"db": db, "user_id": "u"}}

    response = asyncio.run(nodes.search_candidates(state, config))["response"]

    assert "Asha" in response["answer"]
    assert "0 days" in response["answer"]
    assert "Ravi" not in response["answer"]


def test_extra_filter_switches_to_combined_search(monkeypatch):
    parser = QueryParser()

    async def fake_llm(**kwargs):
        return (
            '{"query_type": "find_candidates_by_skill", '
            '"parameters": {"skill": "Python", "stage": "screening"}}'
        )

    monkeypatch.setattr(parser.llm_service, "generate_response", fake_llm)

    result = asyncio.run(parser.parse("Python candidates in screening"))

    assert result["success"]
    assert result["query_type"] == "search_candidates"


def test_text_none_is_ignored():
    parameters = {"skill": "None", "stage": "interview", "max_notice_days": 10}

    valid, error = QueryParser().validate_parameters("search_candidates", parameters)

    assert valid
    assert parameters == {"stage": "interview", "max_notice_days": 10}
