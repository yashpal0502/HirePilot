import os

from dotenv import load_dotenv

from app.ai.providers.ollama_provider import OllamaProvider

load_dotenv()


class LLMService:

    def __init__(self):

        provider_name = os.getenv("LLM_PROVIDER", "ollama").lower()

        if provider_name == "ollama":

            self.provider = OllamaProvider()

        else:

            raise ValueError(f"Unsupported LLM provider: {provider_name}")

    async def generate_response(self, prompt: str, system_prompt: str) -> str:

        return await self.provider.generate_response(
            prompt=prompt, system_prompt=system_prompt
        )
