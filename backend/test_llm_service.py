import asyncio

from app.ai.llm_service import LLMService


async def main():

    llm = LLMService()

    response = await llm.generate_response(
        prompt="Explain HirePilot in simple terms.",
        system_prompt=(
            "You are HirePilot, an intelligent " "recruitment management assistant."
        ),
    )

    print("\nGenerated Response:\n")
    print(response)


if __name__ == "__main__":
    asyncio.run(main())
