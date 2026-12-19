import logging

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials

from app.schemas.assistant import (
    AssistantRequest,
    AssistantResponse,
    RecruitmentQueryRequest,
)

from app.ai.rag.rag_service import RAGService
from app.ai.llm_service import LLMService
from app.ai.query_classifier import QueryClassifier
from app.ai.query_parser import QueryParser

from app.core.supabase import get_user_supabase
from app.core.dependencies import get_current_user, security

from app.services.recruitment_query_service import RecruitmentQueryService

router = APIRouter(prefix="/api/assistant", tags=["AI Assistant"])

logger = logging.getLogger(__name__)

# Initialize services
rag_service = RAGService()
llm_service = LLMService()
query_classifier = QueryClassifier()
query_parser = QueryParser()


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
# GENERAL AI RESPONSE
# --------------------------------------------------


async def generate_general_response(question: str):

    system_prompt = """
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

    answer = await llm_service.generate_response(
        prompt=question,
        system_prompt=system_prompt,
    )

    return {
        "answer": answer,
        "sources": [],
    }


# --------------------------------------------------
# NEW INTELLIGENT QUERY ROUTER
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

        # Step 1: Classify user intent
        intent = await query_classifier.classify(question)

        logger.info(
            "Assistant query classified: %s",
            intent,
        )

        # Step 2: Route based on intent

        # RECRUITMENT
        if intent == "recruitment":

            # Extract query type and parameters
            parsed = await query_parser.parse(question)

            if not parsed["success"]:

                return {
                    "intent": "recruitment",
                    "success": False,
                    "answer": (
                        "I couldn't understand the recruitment query "
                        "or identify all required parameters."
                    ),
                    "error": parsed["error"],
                    "data": None,
                }

            # Create authenticated Supabase client
            db = get_user_supabase(credentials.credentials)

            query_service = RecruitmentQueryService(
                db=db,
                user_id=str(current_user.id),
            )

            query_type = parsed["query_type"]
            parameters = parsed["parameters"]

            # Execute only predefined operations
            if query_type == "count_candidates":

                result = query_service.count_candidates()

            elif query_type == "count_candidates_by_stage":

                result = query_service.count_candidates_by_stage(parameters["stage"])

            elif query_type == "get_open_jobs":

                result = query_service.get_open_jobs()

            elif query_type == "find_candidates_by_skill":

                result = query_service.find_candidates_by_skill(parameters["skill"])

            elif query_type == "get_candidates_for_job":

                result = query_service.get_candidates_for_job(parameters["job_id"])

            else:

                raise HTTPException(
                    status_code=400,
                    detail="Unsupported recruitment operation.",
                )

            return {
                "intent": "recruitment",
                "query_type": query_type,
                "success": True,
                "data": result,
                "error": None,
            }

        # HR POLICY
        elif intent == "hr_policy":

            result = await rag_service.ask_question(question)

            return {
                "intent": "hr_policy",
                "success": True,
                "answer": result["answer"],
                "sources": result["sources"],
                "error": None,
            }

        # GENERAL
        elif intent == "general":

            result = await generate_general_response(question)

            return {
                "intent": "general",
                "success": True,
                "answer": result["answer"],
                "sources": [],
                "error": None,
            }

        raise HTTPException(
            status_code=400,
            detail="Unable to identify query intent.",
        )

    except HTTPException:
        raise

    except Exception:

        logger.exception("Intelligent Query Routing Error")

        raise HTTPException(
            status_code=500,
            detail="Unable to process your question right now.",
        )
