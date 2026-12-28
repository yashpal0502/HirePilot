from app.ai.rag.rag_pipeline import RAGPipeline

from app.ai.rag.prompts import (
    SYSTEM_PROMPT,
    USER_PROMPT_TEMPLATE,
    ABSTAIN_MESSAGE,
    is_abstention,
)

from app.ai.llm_service import LLMService


class RAGService:

    def __init__(self):

        self.rag_pipeline = RAGPipeline(top_k=4)

        self.llm_service = LLMService()

    async def ask_question(self, question: str, search_query: str | None = None):

        # Step 1: Retrieve relevant context
        retrieval_result = self.rag_pipeline.retrieve_context(search_query or question)

        context = retrieval_result["context"]

        sources = retrieval_result["sources"]

        # Step 2: Handle empty retrieval
        if not retrieval_result["retrieved_documents"]:

            return {
                "question": question,
                "answer": ABSTAIN_MESSAGE,
                "sources": [],
            }

        # Step 3: Prepare prompt
        prompt = USER_PROMPT_TEMPLATE.format(context=context, question=question)

        # Step 4: Generate LLM response
        answer = await self.llm_service.generate_response(
            prompt=prompt, system_prompt=SYSTEM_PROMPT
        )

        # Do not cite pages for an answer that says nothing was found.
        if is_abstention(answer):
            sources = []

        # Step 5: Return answer and sources
        return {"question": question, "answer": answer, "sources": sources}
