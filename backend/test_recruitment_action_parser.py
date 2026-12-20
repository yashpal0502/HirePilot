import asyncio

from app.ai.recruitment_action_parser import RecruitmentActionParser


async def main():

    parser = RecruitmentActionParser()

    test_requests = [
        "Move Rahul Sharma to interview.",
        "Reject Priya Sharma.",
        "Move Amit to technical interview.",
        "Select Rahul Sharma.",
        "How many candidates do I have?",
    ]

    for request in test_requests:

        print("\nUser:", request)

        result = await parser.parse(request)

        print("Parser output:", result)


if __name__ == "__main__":
    asyncio.run(main())
