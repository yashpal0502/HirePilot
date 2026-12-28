import asyncio

from app.ai.graph import nodes
from app.ai.graph.workflow import assistant_graph
from app.ai.rag.prompts import ABSTAIN_MESSAGE


def run(monkeypatch, answers):
    """Ask a policy question. `answers` are returned one per search attempt."""
    searches = []

    async def fake_classify(question):
        return "hr_policy"

    async def fake_rewrite(**kwargs):
        return "resignation written notice requirement"

    async def fake_ask(question, search_query=None):
        searches.append(search_query)
        return {"answer": answers[len(searches) - 1], "sources": []}

    monkeypatch.setattr(nodes.query_classifier, "classify", fake_classify)
    monkeypatch.setattr(nodes.llm_service, "generate_response", fake_rewrite)
    monkeypatch.setattr(nodes.rag_service, "ask_question", fake_ask)

    state = asyncio.run(assistant_graph.ainvoke({"question": "notice period?"}))
    return state["response"]["answer"], searches


def test_no_retry_when_answer_is_found(monkeypatch):
    answer, searches = run(monkeypatch, ["Two weeks."])

    assert answer == "Two weeks."
    assert searches == [None]


def test_retry_finds_the_answer(monkeypatch):
    answer, searches = run(monkeypatch, [ABSTAIN_MESSAGE, "Two weeks."])

    assert answer == "Two weeks."
    assert searches == [None, "resignation written notice requirement"]


def test_retries_only_once(monkeypatch):
    answer, searches = run(monkeypatch, [ABSTAIN_MESSAGE, ABSTAIN_MESSAGE])

    assert answer == ABSTAIN_MESSAGE
    assert len(searches) == 2
