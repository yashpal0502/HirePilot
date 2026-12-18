from fastapi import APIRouter, Depends, HTTPException, status

from app.schemas.assistant import AssistantRequest, AssistantResponse

from app.ai.rag.rag_service import RAGService

from app.core.dependencies import get_current_user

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
