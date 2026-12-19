import asyncio

from app.ai.query_classifier import QueryClassifier


async def main():

    classifier = QueryClassifier()

    test_questions = [
        # Recruitment questions
        "How many candidates do I have?",
        "Show me all open jobs.",
        "Find candidates with Python skills.",
        "How many candidates are currently in the interview stage?",
        "Find candidates with a 30-day notice period.",
        # HR policy questions
        "How many paid sick leaves do employees receive?",
        "What is the company's notice period policy?",
        "Can employees carry forward unused leaves?",
        # General questions
        "What can you help me with?",
        "Explain what HirePilot does.",
        "Hello, how are you?",
    ]

    print("\n===== QUERY CLASSIFIER TEST =====\n")

    for question in test_questions:

        result = await classifier.classify_detailed(question)

        print("Question:", question)
        print("Intent:", result["intent"])
        print("Method:", result["method"])
        print("Raw LLM:", result["raw"])
        print("-" * 60)


if __name__ == "__main__":
    asyncio.run(main())
