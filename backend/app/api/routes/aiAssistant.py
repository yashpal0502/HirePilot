from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials

from app.schemas.assistant import (
    AssistantRequest,
    AssistantResponse,
    RecruitmentQueryRequest,
)

from app.ai.rag.rag_service import RAGService
from app.core.supabase import get_user_supabase

from app.core.dependencies import get_current_user, security
from app.services.recruitment_query_service import RecruitmentQueryService

import logging

router = APIRouter(prefix="/api/assistant", tags=["AI Assistant"])


rag_service = RAGService()
logger = logging.getLogger(__name__)


@router.post("/ask", response_model=AssistantResponse)
async def ask_assistant(
    request: AssistantRequest, current_user=Depends(get_current_user)
):
    try:
        result = await rag_service.ask_question(request.question)

        return result

    except Exception as e:
        logger.exception("Assistant API Error")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to process your question right now.",
        )


@router.post("/recruitment-query")
async def recruitment_query(
    request: RecruitmentQueryRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user=Depends(get_current_user),
):
    try:
        # Create a Supabase client scoped to the authenticated user
        db = get_user_supabase(credentials.credentials)

        # Initialize recruitment query service
        query_service = RecruitmentQueryService(db=db, user_id=str(current_user.id))

        # Route the request to the appropriate predefined query
        if request.query_type == "count_candidates":

            return query_service.count_candidates()

        elif request.query_type == "count_candidates_by_stage":

            if not request.stage:
                raise HTTPException(status_code=400, detail="Stage is required.")

            return query_service.count_candidates_by_stage(request.stage)

        elif request.query_type == "get_open_jobs":

            return query_service.get_open_jobs()

        elif request.query_type == "find_candidates_by_skill":

            if not request.skill or not request.skill.strip():
                raise HTTPException(status_code=400, detail="Skill is required.")

            return query_service.find_candidates_by_skill(request.skill)

        elif request.query_type == "get_candidates_for_job":

            if not request.job_id:
                raise HTTPException(status_code=400, detail="Job ID is required.")

            return query_service.get_candidates_for_job(request.job_id)

        else:
            raise HTTPException(
                status_code=400, detail="Unsupported recruitment query type."
            )

    except HTTPException:
        raise

    except Exception:
        logger.exception("Recruitment Query API Error")

        raise HTTPException(
            status_code=500, detail="Unable to process recruitment query."
        )
