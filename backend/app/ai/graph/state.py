from typing import TypedDict


class AssistantState(TypedDict, total=False):
    """
    The data that travels through the graph.

    Each node reads what it needs and returns only the keys it changes.
    """

    question: str  # what the recruiter asked
    intent: str  # recruitment / hr_policy / general
    action: dict  # output of the action parser
    query: dict  # output of the query parser
    search_query: str  # rewritten policy question, set only on a retry
    response: dict  # final JSON sent to the frontend
