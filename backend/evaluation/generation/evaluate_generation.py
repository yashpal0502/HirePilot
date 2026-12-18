import asyncio
import json
import os
from collections import defaultdict
from datetime import datetime
from pathlib import Path

from app.ai.rag.prompts import is_abstention
from app.ai.rag.rag_service import RAGService

# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

BACKEND_DIR = Path(__file__).resolve().parents[2]

DATASET_PATH = BACKEND_DIR / "evaluation" / "datasets" / "rag_evaluation_dataset.json"

REPORT_PATH = (
    BACKEND_DIR / "evaluation" / "reports" / "generation_evaluation_report.json"
)


# The judge uses the same local model as the generator, so treat it as a
# signal to spot-check. Set EVAL_LLM_JUDGE=0 to skip it.
USE_LLM_JUDGE = os.getenv("EVAL_LLM_JUDGE", "1") == "1"

JUDGE_PROMPT = """Grade an HR assistant's answer.

Question: {question}
Reference answer: {expected}
Assistant answer: {answer}

Compare key facts and numbers. Reply with one word:
CORRECT (all key facts match), PARTIAL (some match, or something is
missing or contradicted), or INCORRECT."""


# --------------------------------------------------
# SCORING
# --------------------------------------------------


def mean(values):

    values = list(values)

    return round(sum(values) / len(values), 4) if values else None


def page_set(sources):

    return {(source["source"], source["page"]) for source in sources}


async def judge_answer(llm_service, case, answer):

    reply = await llm_service.generate_response(
        prompt=JUDGE_PROMPT.format(
            question=case["question"],
            expected=case["expected_answer"],
            answer=answer,
        ),
        system_prompt="You are a strict grader. Reply with exactly one word.",
    )

    # INCORRECT must be checked first because it contains "CORRECT".
    for label in ("INCORRECT", "PARTIAL", "CORRECT"):
        if label in reply.upper():
            return label

    return "UNKNOWN"


async def score_case(case, answer, sources, llm_service):

    abstained = is_abstention(answer)

    should_abstain = case["expected_behavior"] == "abstain"

    score = {
        "abstained": abstained,
        "behavior_correct": abstained == should_abstain,
        "judge": None,
    }

    expected = page_set(case.get("expected_sources", []))

    if expected:

        cited = page_set(sources)

        hits = expected & cited

        score["source_recall"] = len(hits) / len(expected)

        score["source_precision"] = len(hits) / len(cited) if cited else 0.0

    # Correctness is only judged for questions that should be answered.
    if not should_abstain:

        if abstained:
            score["judge"] = "INCORRECT"

        elif USE_LLM_JUDGE:
            score["judge"] = await judge_answer(llm_service, case, answer)

    # judge is None for questions that should be abstained, or when disabled.
    score["passed"] = score["behavior_correct"] and score["judge"] in (None, "CORRECT")

    return score


def summarize(results):

    ok = [r for r in results if r["status"] == "success"]

    answerable = [r for r in ok if r["answerable"]]

    unanswerable = [r for r in ok if not r["answerable"]]

    summary = {
        "pass_rate": mean(r["score"]["passed"] for r in ok),
        "behavior_accuracy": mean(r["score"]["behavior_correct"] for r in ok),
        # Answerable questions the system refused.
        "false_abstention_rate": mean(r["score"]["abstained"] for r in answerable),
        # Unanswerable questions the system answered anyway.
        "false_answer_rate": mean(not r["score"]["abstained"] for r in unanswerable),
        "avg_source_recall": mean(r["score"]["source_recall"] for r in answerable),
        "avg_source_precision": mean(
            r["score"]["source_precision"] for r in answerable
        ),
    }

    if USE_LLM_JUDGE:
        summary["judged_correct_rate"] = mean(
            r["score"]["judge"] == "CORRECT" for r in answerable
        )

    for field in ("category", "difficulty"):

        groups = defaultdict(list)

        for r in ok:
            groups[r[field]].append(r["score"]["passed"])

        summary[f"pass_rate_by_{field}"] = {k: mean(v) for k, v in groups.items()}

    return summary


# --------------------------------------------------
# LOAD DATASET
# --------------------------------------------------


def load_dataset():

    with open(DATASET_PATH, "r", encoding="utf-8") as file:

        return json.load(file)


# --------------------------------------------------
# GENERATION EVALUATION
# --------------------------------------------------


async def evaluate_generation():

    dataset = load_dataset()

    rag_service = RAGService()

    results = []

    print("\nStarting generation evaluation...\n")

    for index, case in enumerate(dataset, start=1):

        question = case["question"]

        print(f"Processing Question {index}/{len(dataset)}")

        try:

            response = await rag_service.ask_question(question)

            result = {
                "id": case["id"],
                "category": case.get("category"),
                "difficulty": case.get("difficulty"),
                "question": question,
                "answer": response["answer"],
                "sources": response["sources"],
                "expected_behavior": case.get("expected_behavior"),
                "expected_answer": case.get("expected_answer"),
                "answerable": case.get("answerable"),
                "status": "success",
            }

            result["score"] = await score_case(
                case, response["answer"], response["sources"], rag_service.llm_service
            )

        except Exception as error:

            result = {
                "id": case["id"],
                "question": question,
                "error": str(error),
                "status": "failed",
            }

        results.append(result)

    # --------------------------------------------------
    # SAVE REPORT
    # --------------------------------------------------

    retriever = rag_service.rag_pipeline.retriever

    report = {
        # Settings that produced this report, so old reports can be recognised.
        "config": {
            "timestamp": datetime.now().isoformat(timespec="seconds"),
            "llm_model": rag_service.llm_service.provider.model_name,
            "embedding_model": os.getenv("EMBEDDING_MODEL", "bge-m3:latest"),
            "top_k": retriever.top_k,
            "distance_threshold": retriever.distance_threshold,
            "llm_judge": USE_LLM_JUDGE,
        },
        "summary": summarize(results),
        "total_questions": len(dataset),
        "successful": sum(1 for result in results if result["status"] == "success"),
        "failed": sum(1 for result in results if result["status"] == "failed"),
        "results": results,
    }

    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)

    with open(REPORT_PATH, "w", encoding="utf-8") as file:

        json.dump(report, file, indent=4, ensure_ascii=False)

    print("\nGeneration evaluation completed.")

    print(json.dumps(report["summary"], indent=4))

    print(f"Report saved at: {REPORT_PATH}")


# --------------------------------------------------
# MAIN
# --------------------------------------------------

if __name__ == "__main__":

    asyncio.run(evaluate_generation())
