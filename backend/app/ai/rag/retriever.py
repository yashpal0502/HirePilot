from app.ai.rag.chroma_store import ChromaVectorStore


class PolicyRetriever:

    def __init__(self, top_k: int = 4):

        self.vector_store = ChromaVectorStore()

        self.retriever = self.vector_store.vector_store.as_retriever(
            search_type="similarity", search_kwargs={"k": top_k}
        )

    def retrieve(self, query: str):

        if not query or not query.strip():
            return []

        documents = self.retriever.invoke(query)

        return documents
