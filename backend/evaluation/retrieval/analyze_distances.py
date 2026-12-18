import json
from pathlib import Path

from app.ai.rag.chroma_store import ChromaVectorStore

# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

BACKEND_DIR = Path(__file__).resolve().parents[2]

DATASET_PATH = BACKEND_DIR / "evaluation" / "datasets" / "rag_evaluation_dataset.json"

SELECTED_IDS = [1, 2, 3, 4, 35, 36, 37, 48, 49]

TOP_K = 4


# --------------------------------------------------
# LOAD DATASET
# --------------------------------------------------


def load_dataset():

    with open(DATASET_PATH, "r", encoding="utf-8") as file:
        return json.load(file)


# --------------------------------------------------
# GET EXPECTED SOURCES
# --------------------------------------------------


def get_expected_sources(case):

    return {
        (source["source"], source["page"])
        for source in case["expected_retrieval_sources"]
    }


# --------------------------------------------------
# ANALYZE DISTANCES
# --------------------------------------------------


def analyze():

    dataset = load_dataset()

    vector_store = ChromaVectorStore()

    print("\n========== RETRIEVAL DISTANCE ANALYSIS ==========\n")

    selected_cases = [case for case in dataset if case["id"] in SELECTED_IDS]

    for case in selected_cases:

        question_id = case["id"]
        question = case["question"]

        expected_sources = get_expected_sources(case)

        results = vector_store.search_with_scores(query=question, k=TOP_K)

        print("\n" + "=" * 80)

        print(f"QUESTION ID: {question_id}")
        print(f"QUESTION: {question}")

        print(f"ANSWERABLE: {case.get('answerable')}")
        print(f"EXPECTED BEHAVIOR: {case.get('expected_behavior')}")

        print("\nEXPECTED RETRIEVAL SOURCES:")

        if expected_sources:
            for source, page in sorted(expected_sources):
                print(f"  {source} | Page {page}")
        else:
            print("  None")

        print("\nRETRIEVED DOCUMENTS:")

        seen_pages = set()

        for rank, (document, distance) in enumerate(results, start=1):

            source = document.metadata.get("source")
            page = document.metadata.get("page")

            identifier = (source, page)

            if identifier in seen_pages:
                continue

            seen_pages.add(identifier)

            is_relevant = identifier in expected_sources

            print(f"\nRank: {rank}")
            print(f"Source: {source}")
            print(f"Page: {page}")
            print(f"Distance: {float(distance):.4f}")
            print(f"Relevant: {is_relevant}")

    print("\nAnalysis completed.")


if __name__ == "__main__":
    analyze()
