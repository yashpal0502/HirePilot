import logging

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials

from app.schemas.assistant import (
    AssistantRequest,
    AssistantResponse,
    RecruitmentQueryRequest,
)

from app.ai.graph.nodes import rag_service
from app.ai.graph.workflow import assistant_graph

from app.core.supabase import get_user_supabase
from app.core.dependencies import get_current_user, security

from app.services.recruitment_query_service import RecruitmentQueryService

router = APIRouter(prefix="/api/assistant", tags=["AI Assistant"])

logger = logging.getLogger(__name__)


# --------------------------------------------------
# EXISTING RAG ENDPOINT
# --------------------------------------------------


@router.post("/ask", response_model=AssistantResponse)
async def ask_assistant(
    request: AssistantRequest,
    current_user=Depends(get_current_user),
):
    try:
        result = await rag_service.ask_question(request.question)

        return result

    except Exception:
        logger.exception("Assistant API Error")

        raise HTTPException(
            status_code=500,
            detail="Unable to process your question right now.",
        )


# --------------------------------------------------
# EXISTING RECRUITMENT QUERY ENDPOINT
# --------------------------------------------------


@router.post("/recruitment-query")
async def recruitment_query(
    request: RecruitmentQueryRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user=Depends(get_current_user),
):
    try:
        db = get_user_supabase(credentials.credentials)

        query_service = RecruitmentQueryService(
            db=db,
            user_id=str(current_user.id),
        )

        if request.query_type == "count_candidates":

            return query_service.count_candidates()

        elif request.query_type == "count_candidates_by_stage":

            if not request.stage:
                raise HTTPException(
                    status_code=400,
                    detail="Stage is required.",
                )

            return query_service.count_candidates_by_stage(request.stage)

        elif request.query_type == "get_open_jobs":

            return query_service.get_open_jobs()

        elif request.query_type == "find_candidates_by_skill":

            if not request.skill or not request.skill.strip():
                raise HTTPException(
                    status_code=400,
                    detail="Skill is required.",
                )

            return query_service.find_candidates_by_skill(request.skill)

        elif request.query_type == "get_candidates_for_job":

            if not request.job_id:
                raise HTTPException(
                    status_code=400,
                    detail="Job ID is required.",
                )

            return query_service.get_candidates_for_job(request.job_id)

        raise HTTPException(
            status_code=400,
            detail="Unsupported recruitment query type.",
        )

    except HTTPException:
        raise

    except Exception:
        logger.exception("Recruitment Query API Error")

        raise HTTPException(
            status_code=500,
            detail="Unable to process recruitment query.",
        )


# --------------------------------------------------
# INTELLIGENT QUERY ROUTER (LangGraph)
# --------------------------------------------------


@router.post("/query")
async def intelligent_query(
    request: AssistantRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user=Depends(get_current_user),
):
    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty.",
        )

    try:
        # Per-request details that the nodes need
        config = {
            "configurable": {
                "db": get_user_supabase(credentials.credentials),
                "user_id": str(current_user.id),
            }
        }

        # The flow itself lives in app/ai/graph/workflow.py
        final_state = await assistant_graph.ainvoke({"question": question}, config)

        return final_state["response"]

    except HTTPException:
        raise

    except Exception:
        logger.exception("Intelligent Query Routing Error")

        raise HTTPException(
            status_code=500,
            detail="Unable to process your question right now.",
        )
