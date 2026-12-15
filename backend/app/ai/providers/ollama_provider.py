import os

from dotenv import load_dotenv
from langchain_ollama import ChatOllama
from langchain_core.messages import SystemMessage, HumanMessage

from app.ai.providers.base import BaseLLMProvider

load_dotenv()


class OllamaProvider(BaseLLMProvider):

    def __init__(self):

        self.model_name = os.getenv("LLM_MODEL", "llama3.2:latest")

        self.base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

        self.llm = ChatOllama(
            model=self.model_name, base_url=self.base_url, temperature=0.1
        )

    async def generate_response(self, prompt: str, system_prompt: str) -> str:

        messages = [SystemMessage(content=system_prompt), HumanMessage(content=prompt)]

        response = await self.llm.ainvoke(messages)

        return response.content
