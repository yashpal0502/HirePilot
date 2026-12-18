import json
from pathlib import Path
from collections import defaultdict

from app.ai.rag.chroma_store import ChromaVectorStore

# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

BACKEND_DIR = Path(__file__).resolve().parents[2]

DATASET_PATH = BACKEND_DIR / "evaluation" / "datasets" / "rag_evaluation_dataset.json"

REPORT_PATH = (
    BACKEND_DIR / "evaluation" / "reports" / "threshold_evaluation_report.json"
)

TOP_K = 4

# Candidate distance thresholds
THRESHOLDS = [0.60, 0.65, 0.70, 0.75, 0.80, 0.85, 0.90, 0.95, 1.00, 1.10, 1.20]

# Recall comes first: the LLM already abstains on unanswerable questions,
# but it cannot answer a question whose evidence was filtered out.
TARGET_HIT_RATE = 0.97


# --------------------------------------------------
# LOAD DATASET
# --------------------------------------------------


def load_dataset():

    with open(DATASET_PATH, "r", encoding="utf-8") as file:
        return json.load(file)


# --------------------------------------------------
# DOCUMENT IDENTIFICATION
# --------------------------------------------------


def get_identifier(document):

    return (document.metadata.get("source"), document.metadata.get("page"))


def get_expected_sources(case):

    return {
        (source["source"], source["page"])
        for source in case["expected_retrieval_sources"]
    }


# --------------------------------------------------
# RETRIEVE DOCUMENTS WITH DISTANCES
# --------------------------------------------------


def retrieve_documents(vector_store, question):

    results = vector_store.search_with_scores(query=question, k=TOP_K)

    # Store the best matching chunk for each page
    best_page_results = {}

    for document, distance in results:

        distance = float(distance)

        identifier = get_identifier(document)

        # Keep the chunk with the lowest distance
        if (
            identifier not in best_page_results
            or distance < best_page_results[identifier][1]
        ):

            best_page_results[identifier] = (document, distance)

    return list(best_page_results.values())


# --------------------------------------------------
# EVALUATE A SINGLE THRESHOLD
# --------------------------------------------------


def evaluate_threshold(dataset, retrieved_results, threshold):

    total_relevant = 0
    total_retrieved = 0
    total_expected = 0

    supported_questions = 0
    supported_hits = 0

    unsupported_questions = 0
    unsupported_rejections = 0

    question_results = []

    for case, results in zip(dataset, retrieved_results):

        expected = get_expected_sources(case)

        filtered_results = [
            (document, distance)
            for document, distance in results
            if distance <= threshold
        ]

        retrieved_ids = {get_identifier(document) for document, _ in filtered_results}

        relevant = retrieved_ids.intersection(expected)

        total_relevant += len(relevant)
        total_retrieved += len(retrieved_ids)

        if expected:

            supported_questions += 1
            total_expected += len(expected)

            if relevant:
                supported_hits += 1

        else:

            unsupported_questions += 1

            if not filtered_results:
                unsupported_rejections += 1

        question_results.append(
            {
                "id": case["id"],
                "question": case["question"],
                "retrieved_count": len(filtered_results),
                "relevant_count": len(relevant),
                "retrieved_sources": [
                    {
                        "source": get_identifier(document)[0],
                        "page": get_identifier(document)[1],
                        "distance": round(distance, 4),
                    }
                    for document, distance in filtered_results
                ],
            }
        )

    precision = total_relevant / total_retrieved if total_retrieved else 0

    recall = total_relevant / total_expected if total_expected else 0

    hit_rate = supported_hits / supported_questions if supported_questions else 0

    rejection_rate = (
        unsupported_rejections / unsupported_questions if unsupported_questions else 0
    )

    return {
        "threshold": threshold,
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "hit_rate": round(hit_rate, 4),
        "unsupported_rejection_rate": round(rejection_rate, 4),
        "total_retrieved": total_retrieved,
        "total_relevant": total_relevant,
        "total_expected": total_expected,
        "question_results": question_results,
    }


# --------------------------------------------------
# MAIN EVALUATION
# --------------------------------------------------


def evaluate():

    dataset = load_dataset()

    vector_store = ChromaVectorStore()

    print("\nCollecting retrieval distances...\n")

    retrieved_results = []

    for case in dataset:

        results = retrieve_documents(vector_store, case["question"])

        retrieved_results.append(results)

        print(f"Collected Question {case['id']}")

    threshold_results = []

    print("\nEvaluating thresholds...\n")

    for threshold in THRESHOLDS:

        result = evaluate_threshold(dataset, retrieved_results, threshold)

        threshold_results.append(result)

        print(
            f"Threshold: {threshold} | "
            f"Precision: {result['precision']} | "
            f"Recall: {result['recall']} | "
            f"Hit Rate: {result['hit_rate']} | "
            f"Unsupported Rejection: "
            f"{result['unsupported_rejection_rate']}"
        )

    info = vector_store.get_collection_info()

    # Lowest threshold that still finds evidence for almost every question.
    recommended = next(
        (r["threshold"] for r in threshold_results if r["hit_rate"] >= TARGET_HIT_RATE),
        None,
    )

    report = {
        "total_questions": len(dataset),
        "top_k": TOP_K,
        "chunks_in_index": info["total_documents"],
        "distance_metric": str(info["collection_configuration"]),
        "target_hit_rate": TARGET_HIT_RATE,
        "recommended_threshold": recommended,
        "threshold_results": threshold_results,
    }

    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)

    with open(REPORT_PATH, "w", encoding="utf-8") as file:

        json.dump(report, file, indent=4, ensure_ascii=False)

    print("\nThreshold evaluation completed.")

    print(f"Recommended threshold (hit rate >= {TARGET_HIT_RATE}): {recommended}")

    print(f"Report saved at: {REPORT_PATH}")


if __name__ == "__main__":

    evaluate()
