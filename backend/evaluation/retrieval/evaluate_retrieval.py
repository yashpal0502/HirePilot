import json
import os
from datetime import datetime
from pathlib import Path
from collections import defaultdict

from app.ai.rag.retriever import PolicyRetriever

# --------------------------------------------------
# PATH CONFIGURATION
# --------------------------------------------------

BACKEND_DIR = Path(__file__).resolve().parents[2]

DATASET_PATH = BACKEND_DIR / "evaluation" / "datasets" / "rag_evaluation_dataset.json"

REPORT_PATH = (
    BACKEND_DIR / "evaluation" / "reports" / "retrieval_evaluation_report.json"
)

K_VALUES = [1, 2, 3, 4]


# --------------------------------------------------
# DATASET LOADING AND VALIDATION
# --------------------------------------------------


def load_dataset():

    with open(DATASET_PATH, "r", encoding="utf-8") as file:
        dataset = json.load(file)

    if not isinstance(dataset, list):
        raise ValueError("Dataset must contain a JSON list.")

    required_fields = {"id", "question", "expected_retrieval_sources"}

    for case in dataset:

        missing = required_fields - case.keys()

        if missing:
            raise ValueError(f"Question {case.get('id')} is missing fields: {missing}")

        if not isinstance(case["expected_retrieval_sources"], list):
            raise ValueError(
                f"Question {case['id']}: expected_retrieval_sources " "must be a list."
            )

    return dataset


# --------------------------------------------------
# DOCUMENT IDENTIFICATION
# --------------------------------------------------


def get_document_identifier(document):

    return (document.metadata.get("source"), document.metadata.get("page"))


def get_expected_identifiers(test_case):

    return {
        (source["source"], source["page"])
        for source in test_case["expected_retrieval_sources"]
    }


def deduplicate_pages(documents):
    """
    Keep only the first occurrence of each unique PDF page.
    Preserve original retrieval ranking.
    """

    unique_documents = []
    seen_pages = set()

    for document in documents:

        identifier = get_document_identifier(document)

        if identifier not in seen_pages:

            seen_pages.add(identifier)
            unique_documents.append(document)

    return unique_documents


# --------------------------------------------------
# RETRIEVAL METRICS
# --------------------------------------------------


def calculate_metrics(retrieved, expected, k):

    retrieved_at_k = retrieved[:k]

    retrieved_ids = {get_document_identifier(doc) for doc in retrieved_at_k}

    relevant = retrieved_ids.intersection(expected)

    # Hit Rate
    hit_rate = 1 if relevant else 0

    # Precision
    precision = len(relevant) / len(retrieved_at_k) if retrieved_at_k else 0

    # Recall
    recall = len(relevant) / len(expected) if expected else 0

    # Reciprocal Rank
    reciprocal_rank = 0

    for rank, document in enumerate(retrieved_at_k, start=1):

        if get_document_identifier(document) in expected:

            reciprocal_rank = 1 / rank
            break

    return {
        "hit_rate": hit_rate,
        "precision": precision,
        "recall": recall,
        "mrr": reciprocal_rank,
    }


# --------------------------------------------------
# MAIN EVALUATION
# --------------------------------------------------


def evaluate():

    dataset = load_dataset()

    retriever = PolicyRetriever(top_k=max(K_VALUES))

    results = []

    metric_totals = defaultdict(lambda: defaultdict(float))

    evaluated_counts = defaultdict(int)

    unsupported_results = []

    print("\nStarting Improved RAG Retrieval Evaluation...\n")

    for test_case in dataset:

        question_id = test_case["id"]
        question = test_case["question"]

        expected = get_expected_identifiers(test_case)

        # Retrieve documents
        documents = retriever.retrieve(question)

        # Convert chunks into unique page-level results
        documents = deduplicate_pages(documents)

        retrieved_identifiers = [get_document_identifier(doc) for doc in documents]

        case_result = {
            "id": question_id,
            "question": question,
            "expected_retrieval_sources": [
                {"source": source, "page": page} for source, page in sorted(expected)
            ],
            "retrieved_sources": [
                {"source": source, "page": page}
                for source, page in retrieved_identifiers
            ],
            "metrics": {},
        }

        # --------------------------------------------------
        # QUESTIONS WITH EXPECTED RETRIEVAL SOURCES
        # --------------------------------------------------

        if expected:

            for k in K_VALUES:

                metrics = calculate_metrics(documents, expected, k)

                case_result["metrics"][f"@{k}"] = metrics

                for metric, value in metrics.items():

                    metric_totals[k][metric] += value

                evaluated_counts[k] += 1

        # --------------------------------------------------
        # QUESTIONS WITHOUT EXPECTED RETRIEVAL SOURCES
        # --------------------------------------------------

        else:

            retrieved_count = len(documents)

            case_result["unsupported_retrieval"] = {
                "retrieved_document_count": retrieved_count,
                "retrieved_any_document": retrieved_count > 0,
            }

            unsupported_results.append(case_result)

        results.append(case_result)

        print(f"Evaluated Question {question_id}")

    # --------------------------------------------------
    # AGGREGATE METRICS
    # --------------------------------------------------

    summary = {}

    for k in K_VALUES:

        count = evaluated_counts[k]

        if count == 0:
            continue

        summary[f"@{k}"] = {
            metric: round(total / count, 4)
            for metric, total in metric_totals[k].items()
        }

    # --------------------------------------------------
    # UNSUPPORTED RETRIEVAL ANALYSIS
    # --------------------------------------------------

    unsupported_total = len(unsupported_results)

    unsupported_documents = sum(
        result["unsupported_retrieval"]["retrieved_document_count"]
        for result in unsupported_results
    )

    questions_with_retrieval = sum(
        result["unsupported_retrieval"]["retrieved_any_document"]
        for result in unsupported_results
    )

    unsupported_summary = {
        "total_questions": unsupported_total,
        "total_retrieved_documents": unsupported_documents,
        "average_retrieved_documents": (
            round(unsupported_documents / unsupported_total, 4)
            if unsupported_total
            else 0
        ),
        "questions_with_retrieved_documents": questions_with_retrieval,
        "retrieval_false_positive_rate": (
            round(questions_with_retrieval / unsupported_total, 4)
            if unsupported_total
            else 0
        ),
    }

    # --------------------------------------------------
    # FINAL REPORT
    # --------------------------------------------------

    # Questions whose relevant page was not retrieved even at the largest k.
    missed_questions = [
        result["id"]
        for result in results
        if result["metrics"] and result["metrics"][f"@{max(K_VALUES)}"]["hit_rate"] == 0
    ]

    report = {
        # Settings that produced this report, so stale reports are visible.
        "config": {
            "timestamp": datetime.now().isoformat(timespec="seconds"),
            "embedding_model": os.getenv("EMBEDDING_MODEL", "bge-m3:latest"),
            "top_k": retriever.top_k,
            "distance_threshold": retriever.distance_threshold,
            "chunks_in_index": retriever.vector_store.get_collection_info()[
                "total_documents"
            ],
        },
        "missed_questions": missed_questions,
        "total_questions": len(dataset),
        "retrievable_questions": sum(
            1 for case in dataset if get_expected_identifiers(case)
        ),
        "questions_without_expected_retrieval_sources": unsupported_total,
        "evaluation_method": "page_level",
        "retrieval_metrics": summary,
        "unsupported_analysis": unsupported_summary,
        "individual_results": results,
    }

    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)

    with open(REPORT_PATH, "w", encoding="utf-8") as file:

        json.dump(report, file, indent=4, ensure_ascii=False)

    # --------------------------------------------------
    # DISPLAY RESULTS
    # --------------------------------------------------

    print("\n========== IMPROVED EVALUATION SUMMARY ==========\n")

    print(json.dumps(summary, indent=4))

    print(f"\nMissed questions (no relevant page): {missed_questions}")

    print("\nUnsupported Retrieval Analysis:\n")

    print(json.dumps(unsupported_summary, indent=4))

    print(f"\nReport saved at: {REPORT_PATH}")


if __name__ == "__main__":

    evaluate()
