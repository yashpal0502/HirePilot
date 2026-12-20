import json
import re

from app.ai.llm_service import LLMService

ALLOWED_ACTION_TYPES = {"update_candidate_stage"}

ALLOWED_STAGES = {
    "applied",
    "screening",
    "interview",
    "technical_interview",
    "hr_interview",
    "selected",
    "rejected",
}


ACTION_PARSER_PROMPT = """
You are a recruitment action parser for HirePilot.

Your task is to understand the recruiter's requested action
and convert it into structured JSON.

SUPPORTED ACTION:

update_candidate_stage

SUPPORTED CANDIDATE STAGES:

- applied
- screening
- interview
- technical_interview
- hr_interview
- selected
- rejected

INSTRUCTIONS:

1. Extract the candidate's full name.
2. Identify the requested target stage.
3. Map rejection requests to the "rejected" stage.
4. Map selection or hiring requests to the "selected" stage.
5. Convert stage names into the exact supported values.
6. Never invent a candidate name.
7. Never invent a target stage.
8. If the request is not a supported candidate action,
   return null values.
9. Do not generate SQL.
10. Do not generate candidate IDs.

EXAMPLES:

User: Move Rahul Sharma to interview.

Output:
{
    "action_type": "update_candidate_stage",
    "candidate_name": "Rahul Sharma",
    "target_stage": "interview"
}

User: Reject Priya Sharma.

Output:
{
    "action_type": "update_candidate_stage",
    "candidate_name": "Priya Sharma",
    "target_stage": "rejected"
}

User: Move Amit to technical interview.

Output:
{
    "action_type": "update_candidate_stage",
    "candidate_name": "Amit",
    "target_stage": "technical_interview"
}

User: How many candidates do I have?

Output:
{
    "action_type": null,
    "candidate_name": null,
    "target_stage": null
}

Return valid JSON only.

USER REQUEST:
{question}
"""


class RecruitmentActionParser:

    def __init__(self):
        self.llm_service = LLMService()

    def failure(self, error: str) -> dict:
        return {
            "success": False,
            "is_action": False,
            "action_type": None,
            "candidate_name": None,
            "target_stage": None,
            "error": error,
        }

    def validate_action(self, result: dict) -> dict:

        action_type = result.get("action_type")
        candidate_name = result.get("candidate_name")
        target_stage = result.get("target_stage")

        if action_type is None:
            return {
                "success": True,
                "is_action": False,
                "action_type": None,
                "candidate_name": None,
                "target_stage": None,
                "error": None,
            }

        if action_type not in ALLOWED_ACTION_TYPES:
            return self.failure("Unsupported recruitment action.")

        if not isinstance(candidate_name, str):
            return self.failure("Candidate name is missing.")

        candidate_name = candidate_name.strip()

        if len(candidate_name) < 2 or len(candidate_name) > 150:
            return self.failure("Invalid candidate name.")

        if not isinstance(target_stage, str):
            return self.failure("Target stage is missing.")

        target_stage = target_stage.strip().lower()

        if target_stage not in ALLOWED_STAGES:
            return self.failure("Unsupported candidate stage.")

        return {
            "success": True,
            "is_action": True,
            "action_type": action_type,
            "candidate_name": candidate_name,
            "target_stage": target_stage,
            "error": None,
        }

    async def parse(self, question: str) -> dict:

        if not isinstance(question, str) or not question.strip():
            return self.failure("Request cannot be empty.")

        try:
            raw = await self.llm_service.generate_response(
                prompt=ACTION_PARSER_PROMPT.replace("{question}", question.strip()),
                system_prompt=(
                    "You are a structured recruitment action parser. "
                    "Return valid JSON only."
                ),
            )

        except Exception:
            return self.failure("LLM service failed.")

        if not isinstance(raw, str) or not raw.strip():
            return self.failure("Empty response from LLM.")

        # Remove optional Markdown code fences
        raw = raw.strip()

        raw = re.sub(r"^```(?:json)?\s*", "", raw, flags=re.IGNORECASE)

        raw = re.sub(r"\s*```$", "", raw)

        try:
            result = json.loads(raw)

        except json.JSONDecodeError:
            return self.failure("Invalid JSON returned by LLM.")

        if not isinstance(result, dict):
            return self.failure("LLM response must be a JSON object.")

        return self.validate_action(result)
