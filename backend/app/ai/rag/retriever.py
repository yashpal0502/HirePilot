from app.ai.rag.chroma_store import ChromaVectorStore


class PolicyRetriever:

    def __init__(self, top_k: int = 4, distance_threshold: float = 0.85):

        self.vector_store = ChromaVectorStore()

        self.top_k = top_k
        self.distance_threshold = distance_threshold

    def retrieve(self, query: str):

        if not query or not query.strip():
            return []

        results = self.vector_store.search_with_scores(query=query, k=self.top_k)

        best_page_results = {}

        for document, distance in results:

            distance = float(distance)

            if distance > self.distance_threshold:
                continue

            identifier = (
                document.metadata.get("source"),
                document.metadata.get("page"),
            )

            if (
                identifier not in best_page_results
                or distance < best_page_results[identifier][1]
            ):

                best_page_results[identifier] = (document, distance)

        return [document for document, distance in best_page_results.values()]
