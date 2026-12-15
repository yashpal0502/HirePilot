from app.ai.rag.rag_pipeline import RAGPipeline

from app.ai.rag.prompts import SYSTEM_PROMPT, USER_PROMPT_TEMPLATE

from app.ai.llm_service import LLMService


class RAGService:

    def __init__(self):

        self.rag_pipeline = RAGPipeline(top_k=4)

        self.llm_service = LLMService()

    async def ask_question(self, question: str):

        # Step 1: Retrieve relevant context
        retrieval_result = self.rag_pipeline.retrieve_context(question)

        context = retrieval_result["context"]

        sources = retrieval_result["sources"]

        # Step 2: Handle empty retrieval
        if not retrieval_result["retrieved_documents"]:

            return {
                "question": question,
                "answer": (
                    "I could not find sufficient information "
                    "in the available HR policy documents "
                    "to answer this question."
                ),
                "sources": [],
            }

        # Step 3: Prepare prompt
        prompt = USER_PROMPT_TEMPLATE.format(context=context, question=question)

        # Step 4: Generate LLM response
        answer = await self.llm_service.generate_response(
            prompt=prompt, system_prompt=SYSTEM_PROMPT
        )

        # Step 5: Return answer and sources
        return {"question": question, "answer": answer, "sources": sources}
