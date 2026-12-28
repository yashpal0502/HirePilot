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


# Router functions only decide which node runs next


def route_by_intent(state: AssistantState):
    return state["intent"]


def route_after_action_parser(state: AssistantState):
    action = state["action"]

    if action.get("success") and action.get("is_action"):
        return "create_proposal"

    return "parse_query"


def route_after_query_parser(state: AssistantState):
    return "run_query" if state["query"]["success"] else END


def build_graph():
    graph = StateGraph(AssistantState)

    graph.add_node("classify", nodes.classify)
    graph.add_node("parse_action", nodes.parse_action)
    graph.add_node("create_proposal", nodes.create_proposal)
    graph.add_node("parse_query", nodes.parse_query)
    graph.add_node("run_query", nodes.run_query)
    graph.add_node("hr_policy", nodes.hr_policy)
    graph.add_node("general", nodes.general)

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
        "parse_query", route_after_query_parser, ["run_query", END]
    )

    graph.add_edge("create_proposal", END)
    graph.add_edge("run_query", END)
    graph.add_edge("hr_policy", END)
    graph.add_edge("general", END)

    return graph.compile()


assistant_graph = build_graph()
