import os
import hashlib
from pathlib import Path

from dotenv import load_dotenv
from langchain_chroma import Chroma

from app.ai.rag.embedding_service import EmbeddingService

load_dotenv()

BACKEND_DIR = Path(__file__).resolve().parents[3]
PROJECT_ROOT = BACKEND_DIR.parent


class ChromaVectorStore:

    def __init__(self):

        self.persist_directory = str((PROJECT_ROOT / "chroma_db").resolve())

        self.collection_name = os.getenv(
            "CHROMA_COLLECTION_NAME", "hirepilot_hr_policies"
        )

        # Initialize existing embedding service
        self.embedding_service = EmbeddingService()

        self.vector_store = self._create_store()

    def _create_store(self):

        return Chroma(
            collection_name=self.collection_name,
            embedding_function=self.embedding_service.embeddings,
            persist_directory=self.persist_directory,
        )

    def reset_collection(self):
        """
        Delete every stored chunk. IDs are hashes of the chunk text, so
        after the loader or splitter changes, old chunks would stay beside
        the new ones. Reset, then re-ingest.
        """

        self.vector_store.delete_collection()

        self.vector_store = self._create_store()

    def get_collection_info(self):

        collection = self.vector_store._collection

        return {
            "collection_name": collection.name,
            "total_documents": collection.count(),
            "persist_directory": self.persist_directory,
            "collection_metadata": collection.metadata,
            "collection_configuration": collection.configuration,
        }

    def add_documents(self, documents):

        if not documents:
            return []

        # Generate deterministic IDs to avoid duplicate
        # records when the same documents are uploaded again.
        ids = []

        for document in documents:

            unique_content = (
                f"{document.metadata.get('source', '')}:"
                f"{document.metadata.get('page', '')}:"
                f"{document.page_content}"
            )

            document_id = hashlib.sha256(unique_content.encode("utf-8")).hexdigest()

            ids.append(document_id)

        self.vector_store.add_documents(documents=documents, ids=ids)

        if len(ids) != len(set(ids)):
            raise ValueError("Duplicate document IDs found in input batch.")

        return ids

    def search(self, query: str, k: int = 4):

        results = self.vector_store.similarity_search(query=query, k=k)

        return results

    def search_with_scores(self, query: str, k: int = 4):

        results = self.vector_store.similarity_search_with_score(query=query, k=k)

        return results
