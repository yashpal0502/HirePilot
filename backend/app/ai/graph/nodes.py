"""
One function per step of the assistant.

Logged-in user details (database client and user id) are passed through
`config`, not through the state.
"""

import logging

from fastapi import HTTPException
from langchain_core.runnables import RunnableConfig

import re

from app.ai.graph.state import AssistantState
from app.ai.llm_service import LLMService
from app.ai.query_classifier import QueryClassifier
from app.ai.query_parser import QueryParser
from app.ai.rag.rag_service import RAGService
from app.ai.recruitment_action_parser import RecruitmentActionParser
from app.schemas.recruitment_action import CandidateStageActionIntent
from app.services.recruitment_action_service import create_candidate_stage_proposal
from app.services.recruitment_query_service import RecruitmentQueryService

logger = logging.getLogger(__name__)

EMAIL_PATTERN = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")

rag_service = RAGService()
llm_service = LLMService()
query_classifier = QueryClassifier()
query_parser = QueryParser()
recruitment_action_parser = RecruitmentActionParser()

GENERAL_SYSTEM_PROMPT = """
    You are HirePilot AI, an intelligent recruitment assistant.

    Help recruiters with general questions related to:
    - Recruitment
    - Hiring processes
    - Job descriptions
    - Interview preparation
    - Candidate evaluation
    - HR best practices

    Do not invent information about the company's internal policies
    or confidential recruitment records.

    Be professional, helpful and concise.
    """


# ---------- Step 1: find the intent ----------


async def classify(state: AssistantState):
    intent = await query_classifier.classify(state["question"])
    logger.info("Assistant query classified: %s", intent)
    return {"intent": intent}


# ---------- Recruitment: actions ----------


async def parse_action(state: AssistantState):
    action = await recruitment_action_parser.parse(state["question"])

    # A small model can mistype an email, so copy it from the question itself
    email = EMAIL_PATTERN.search(state["question"])

    if email and action.get("is_action"):
        action = {**action, "candidate_name": email.group()}

    return {"action": action}


async def create_proposal(state: AssistantState, config: RunnableConfig):
    user = config["configurable"]
    parsed = state["action"]

    action = CandidateStageActionIntent(
        action_type=parsed["action_type"],
        candidate_name=parsed["candidate_name"],
        target_stage=parsed["target_stage"],
    )

    result = create_candidate_stage_proposal(
        db=user["db"], action=action, user_id=user["user_id"]
    )

    return {
        "response": {
            "intent": "recruitment_action",
            "success": True,
            "answer": (
                f"I've prepared a proposal to move "
                f"{result['candidate']['name']} "
                f"to {action.target_stage.replace('_', ' ')}. "
                "Please review and approve or reject this action."
            ),
            "action": result["proposal"],
            "candidate": result["candidate"],
            "error": None,
        }
    }


# ---------- Recruitment: questions about data ----------


async def parse_query(state: AssistantState):
    parsed = await query_parser.parse(state["question"])

    if parsed["success"]:
        return {"query": parsed}

    # Parsing failed, so we already know the final response
    return {
        "query": parsed,
        "response": {
            "intent": "recruitment",
            "success": False,
            "answer": (
                "I couldn't understand the recruitment query "
                "or identify all required parameters."
            ),
            "error": parsed["error"],
            "data": None,
        },
    }


async def resolve_job(state: AssistantState, config: RunnableConfig):
    """Turn the job title the recruiter typed into a job ID."""
    user = config["configurable"]
    service = RecruitmentQueryService(db=user["db"], user_id=user["user_id"])

    title = state["query"]["parameters"]["job_title"]
    jobs = service.find_jobs(title)

    if len(jobs) == 1:
        query = {**state["query"], "parameters": {"job_id": jobs[0]["id"]}}
        return {"query": query}

    if not jobs:
        message = f"I couldn't find a job matching '{title}'."
    else:
        options = "; ".join(
            f"{job['title']} ({job.get('location') or 'no location'}, ID {job['id']})"
            for job in jobs
        )
        message = (
            f"More than one job matches '{title}': {options}. "
            "Please ask again with the full title or the job ID."
        )

    # The frontend shows "error" when success is False
    return {
        "response": {
            "intent": "recruitment",
            "success": False,
            "answer": message,
            "error": message,
            "data": None,
        }
    }


async def run_query(state: AssistantState, config: RunnableConfig):
    user = config["configurable"]
    service = RecruitmentQueryService(db=user["db"], user_id=user["user_id"])

    query_type = state["query"]["query_type"]
    parameters = state["query"]["parameters"]

    if query_type == "count_candidates":
        result = service.count_candidates()
    elif query_type == "count_candidates_by_stage":
        result = service.count_candidates_by_stage(parameters["stage"])
    elif query_type == "get_open_jobs":
        result = service.get_open_jobs()
    elif query_type == "find_candidates_by_skill":
        result = service.find_candidates_by_skill(parameters["skill"])
    elif query_type == "get_candidates_for_job":
        result = service.get_candidates_for_job(parameters["job_id"])
    else:
        raise HTTPException(
            status_code=400, detail="Unsupported recruitment operation."
        )

    return {
        "response": {
            "intent": "recruitment",
            "query_type": query_type,
            "success": True,
            "data": result,
            "error": None,
        }
    }


async def search_candidates(state: AssistantState, config: RunnableConfig):
    user = config["configurable"]
    service = RecruitmentQueryService(db=user["db"], user_id=user["user_id"])

    candidates = service.search_candidates(**state["query"]["parameters"])

    if candidates:
        lines = []

        for c in candidates:
            notice = c.get("notice_period_days")
            notice = "not specified" if notice is None else f"{notice} days"
            lines.append(
                f"- {c['full_name']} | stage: {c.get('current_stage')} "
                f"| notice: {notice} | skills: {', '.join(c.get('skills') or [])}"
            )

        answer = (
            f"Found {len(candidates)} matching candidate(s) "
            "in your records:\n\n" + "\n".join(lines)
        )
    else:
        answer = "No candidates in your records match those filters."

    # The frontend shows "answer" for any intent other than "recruitment",
    # and uses the intent text as the label
    return {
        "response": {
            "intent": "Candidate Search",
            "success": True,
            "answer": answer,
            "error": None,
        }
    }


REWRITE_PROMPT = """
Rewrite this question as a search query for a company HR policy handbook.
Use formal HR wording and add closely related terms.
Return only the search query, on one line.

QUESTION:
{question}
"""


async def rewrite_question(state: AssistantState):
    rewritten = await llm_service.generate_response(
        prompt=REWRITE_PROMPT.format(question=state["question"]),
        system_prompt="You rewrite questions into search queries.",
    )
    search_query = rewritten.strip() or state["question"]
    logger.info("Retrying policy search with: %s", search_query)
    return {"search_query": search_query}


# ---------- HR policy and general ----------


async def hr_policy(state: AssistantState):
    result = await rag_service.ask_question(
        state["question"], search_query=state.get("search_query")
    )

    return {
        "response": {
            "intent": "hr_policy",
            "success": True,
            "answer": result["answer"],
            "sources": result["sources"],
            "error": None,
        }
    }


async def general(state: AssistantState):
    answer = await llm_service.generate_response(
        prompt=state["question"], system_prompt=GENERAL_SYSTEM_PROMPT
    )

    return {
        "response": {
            "intent": "general",
            "success": True,
            "answer": answer,
            "sources": [],
            "error": None,
        }
    }
