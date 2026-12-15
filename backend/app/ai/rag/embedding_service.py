import os

from dotenv import load_dotenv
from langchain_ollama import OllamaEmbeddings

load_dotenv()


class EmbeddingService:

    def __init__(self):

        self.model_name = os.getenv("EMBEDDING_MODEL", "bge-m3:latest")

        self.base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

        self.embeddings = OllamaEmbeddings(
            model=self.model_name, base_url=self.base_url
        )

    async def generate_embedding(self, text: str):

        return await self.embeddings.aembed_query(text)

    async def generate_document_embeddings(self, texts: list[str]):

        return await self.embeddings.aembed_documents(texts)
