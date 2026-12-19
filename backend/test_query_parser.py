import asyncio

from app.ai.query_parser import QueryParser


async def main():

    parser = QueryParser()

    test_questions = [
        "How many candidates do I have?",
        "How many candidates are in the interview stage?",
        "Show me all open jobs.",
        "Find candidates with Python skills.",
    ]

    print("\n===== QUERY PARSER TEST =====\n")

    for question in test_questions:

        result = await parser.parse(question)

        print("Question:", question)
        print("Query Type:", result["query_type"])
        print("Parameters:", result["parameters"])
        print("Success:", result["success"])
        print("Error:", result["error"])

        print("-" * 60)


if __name__ == "__main__":
    asyncio.run(main())
