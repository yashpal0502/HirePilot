"""
Connects the nodes. Read this file to see the whole assistant flow.

START -> classify -+-> hr_policy -> END
                   +-> general   -> END
                   +-> parse_action -+-> create_proposal -> END
                                     +-> parse_query -+-> run_query -> END
                                                      +-> END (not understood)
"""

from langgraph.graph import END, START, StateGraph

from app.ai.graph import nodes
from app.ai.graph.state import AssistantState
from app.ai.rag.prompts import is_abstention

# Router functions only decide which node runs next


def route_by_intent(state: AssistantState):
    return state["intent"]


def route_after_action_parser(state: AssistantState):
    action = state["action"]

    if action.get("success") and action.get("is_action"):
        return "create_proposal"

    return "parse_query"


def route_after_query_parser(state: AssistantState):
    if not state["query"]["success"]:
        return END

    if state["query"]["query_type"] == "get_candidates_for_job":
        return "resolve_job"

    if state["query"]["query_type"] == "search_candidates":
        return "search_candidates"

    return "run_query"


def route_after_resolve_job(state: AssistantState):
    # A response here means no single job was found
    return END if "response" in state else "run_query"


def route_after_policy(state: AssistantState):
    not_found = is_abstention(state["response"]["answer"])

    # search_query exists only after a rewrite, so we retry just once
    if not_found and "search_query" not in state:
        return "rewrite_question"

    return END


def build_graph():
    graph = StateGraph(AssistantState)

    graph.add_node("classify", nodes.classify)
    graph.add_node("parse_action", nodes.parse_action)
    graph.add_node("create_proposal", nodes.create_proposal)
    graph.add_node("parse_query", nodes.parse_query)
    graph.add_node("run_query", nodes.run_query)
    graph.add_node("hr_policy", nodes.hr_policy)
    graph.add_node("general", nodes.general)
    graph.add_node("resolve_job", nodes.resolve_job)
    graph.add_node("search_candidates", nodes.search_candidates)

    graph.add_edge(START, "classify")

    # intent (left) -> node (right)
    graph.add_conditional_edges(
        "classify",
        route_by_intent,
        {
            "recruitment": "parse_action",
            "hr_policy": "hr_policy",
            "general": "general",
        },
    )
    graph.add_conditional_edges(
        "parse_action",
        route_after_action_parser,
        ["create_proposal", "parse_query"],
    )
    graph.add_conditional_edges(
        "parse_query",
        route_after_query_parser,
        ["resolve_job", "run_query", "search_candidates", END],
    )
    graph.add_conditional_edges(
        "resolve_job", route_after_resolve_job, ["run_query", END]
    )

    graph.add_edge("create_proposal", END)
    graph.add_edge("run_query", END)
    graph.add_node("rewrite_question", nodes.rewrite_question)
    graph.add_conditional_edges(
        "hr_policy", route_after_policy, ["rewrite_question", END]
    )
    graph.add_edge("rewrite_question", "hr_policy")
    graph.add_edge("general", END)
    graph.add_edge("search_candidates", END)

    return graph.compile()


assistant_graph = build_graph()
