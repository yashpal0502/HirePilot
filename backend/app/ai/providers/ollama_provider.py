import os

from dotenv import load_dotenv
from langchain_ollama import ChatOllama
from langchain_core.prompts import ChatPromptTemplate

from app.ai.providers.base import BaseLLMProvider

load_dotenv()


class OllamaProvider(BaseLLMProvider):

    def __init__(self):

        self.model_name = os.getenv("LLM_MODEL", "llama3.2:latest")

        self.base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

        self.llm = ChatOllama(
            model=self.model_name, base_url=self.base_url, temperature=0.3
        )

    async def generate_response(
        self, prompt: str, system_prompt: str = "You are a helpful AI assistant."
    ) -> str:

        chat_prompt = ChatPromptTemplate.from_messages(
            [("system", system_prompt), ("human", "{question}")]
        )

        chain = chat_prompt | self.llm

        response = await chain.ainvoke({"question": prompt})

        return response.content
