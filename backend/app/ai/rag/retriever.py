import os

from app.ai.rag.chroma_store import ChromaVectorStore


class PolicyRetriever:

    def __init__(self, top_k: int = 4, distance_threshold: float | None = None):

        self.vector_store = ChromaVectorStore()

        self.top_k = top_k

        # Re-tune with evaluation/retrieval/evaluate_thresholds.py after
        # any change to chunking or embeddings.
        self.distance_threshold = (
            distance_threshold
            if distance_threshold is not None
            else float(os.getenv("RETRIEVAL_DISTANCE_THRESHOLD", "1.0"))
        )

    def retrieve(self, query: str):

        if not query or not query.strip():
            return []

        results = self.vector_store.search_with_scores(query=query, k=self.top_k)

        # Keep every chunk within the threshold, closest first. Several chunks
        # from one page are kept on purpose: a table or section can span
        # chunks. Page-level de-duplication is done when sources are reported.
        return [
            document
            for document, distance in results
            if float(distance) <= self.distance_threshold
        ]
