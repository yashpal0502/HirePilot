from app.ai.rag.retriever import PolicyRetriever
from app.ai.rag.context_builder import ContextBuilder


class RAGPipeline:

    def __init__(self, top_k: int = 4):

        self.retriever = PolicyRetriever(top_k=top_k)

        self.context_builder = ContextBuilder()

    def retrieve_context(self, query: str):

        # Step 1: Retrieve relevant documents
        documents = self.retriever.retrieve(query)

        # Step 2: Build context
        context = self.context_builder.build_context(documents)

        # Step 3: Extract source information
        sources = []

        for document in documents:

            source_info = {
                "source": document.metadata.get("source"),
                "page": document.metadata.get("page"),
            }

            if source_info not in sources:
                sources.append(source_info)

        return {
            "query": query,
            "context": context,
            "sources": sources,
            "retrieved_documents": len(documents),
        }
