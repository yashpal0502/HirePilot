import asyncio

from app.ai.rag.rag_service import RAGService


async def main():

    rag_service = RAGService()

    question = "Does the company offer on-site childcare or lactation rooms?"

    result = await rag_service.ask_question(question)

    print("\nQUESTION:")
    print(result["question"])

    print("\nAI ANSWER:")
    print(result["answer"])

    print("\nSOURCES:")

    for source in result["sources"]:

        print(f"File: {source['source']} | " f"Page: {source['page']}")


if __name__ == "__main__":

    asyncio.run(main())
