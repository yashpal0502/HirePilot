import json
import re
from uuid import UUID

from app.ai.llm_service import LLMService

ALLOWED_QUERY_TYPES = {
    "count_candidates",
    "count_candidates_by_stage",
    "get_open_jobs",
    "find_candidates_by_skill",
    "get_candidates_for_job",
}

ALLOWED_STAGES = {
    "applied",
    "screening",
    "interview",
    "technical_interview",
    "hr_interview",
    "selected",
    "rejected",
}

REQUIRED_PARAMETERS = {
    "count_candidates": set(),
    "count_candidates_by_stage": {"stage"},
    "get_open_jobs": set(),
    "find_candidates_by_skill": {"skill"},
    "get_candidates_for_job": {"job_title"},
}

QUERY_PARSER_PROMPT = """
You are a query parser for HirePilot,
an AI-powered recruitment management system.

Convert the recruiter's question into structured JSON.

Supported operations:

1. count_candidates
   Parameters: {}

2. count_candidates_by_stage
   Parameters: {"stage": "stage_name"}

3. get_open_jobs
   Parameters: {}

4. find_candidates_by_skill
   Parameters: {"skill": "skill_name"}

5. get_candidates_for_job
   Parameters: {"job_title": "job title or job ID"}
   Example: "Who applied for the Data Analyst role?"
   gives {"job_title": "Data Analyst"}

Rules:
- Select exactly one supported query type.
- Extract only the required parameters.
- Do not invent missing values or job IDs.
- Do not generate SQL.
- If a required parameter is unavailable, return null for it.
- Return valid JSON only.
- Do not include explanations or markdown.
- Do not invent missing values, job titles or job IDs.

Expected output:

{{
    "query_type": "query_type_name",
    "parameters": {{}}
}}

USER QUESTION:
{question}
"""


class QueryParser:

    def __init__(self):
        self.llm_service = LLMService()

    def failure(self, error: str) -> dict:
        return {
            "query_type": None,
            "parameters": {},
            "success": False,
            "error": error,
        }

    def validate_parameters(
        self, query_type: str, parameters: dict
    ) -> tuple[bool, str | None]:

        required = REQUIRED_PARAMETERS[query_type]

        # Reject unexpected parameters
        unexpected = parameters.keys() - required

        if unexpected:
            return False, (f"Unexpected parameters: {', '.join(unexpected)}")

        # Check missing or null parameters
        missing = {
            key for key in required if key not in parameters or parameters[key] is None
        }

        if missing:
            return False, (f"Missing required parameters: {', '.join(missing)}")

        # Validate candidate stage
        if query_type == "count_candidates_by_stage":

            stage = parameters["stage"]

            if not isinstance(stage, str):
                return False, "Stage must be a string."

            stage = stage.strip().lower()

            if stage not in ALLOWED_STAGES:
                return False, f"Invalid candidate stage: {stage}"

            parameters["stage"] = stage

        # Validate skill
        if query_type == "find_candidates_by_skill":

            skill = parameters["skill"]

            if not isinstance(skill, str) or not skill.strip():
                return False, "Skill cannot be empty."

            parameters["skill"] = skill.strip()

        # Validate job title
        if query_type == "get_candidates_for_job":

            title = parameters["job_title"]

            if not isinstance(title, str) or not title.strip():
                return False, "Job title cannot be empty."

            parameters["job_title"] = title.strip()

        return True, None

    async def parse(self, question: str) -> dict:

        if not isinstance(question, str) or not question.strip():
            return self.failure("Question cannot be empty.")

        try:
            raw = await self.llm_service.generate_response(
                prompt=QUERY_PARSER_PROMPT.replace("{question}", question.strip()),
                system_prompt=(
                    "You are a structured query parser. " "Return valid JSON only."
                ),
            )

        except Exception:
            return self.failure("LLM service failed.")

        if not isinstance(raw, str) or not raw.strip():
            return self.failure("Empty response from LLM.")

        # Handle optional Markdown JSON code fences
        raw = raw.strip()
        raw = re.sub(r"^```(?:json)?\s*", "", raw, flags=re.IGNORECASE)
        raw = re.sub(r"\s*```$", "", raw)

        try:
            result = json.loads(raw)
        except json.JSONDecodeError:
            return self.failure("Invalid JSON returned by LLM.")

        if not isinstance(result, dict):
            return self.failure("LLM response must be a JSON object.")

        query_type = result.get("query_type")
        parameters = result.get("parameters")

        if not isinstance(query_type, str):
            return self.failure("Invalid or missing query type.")

        if query_type not in ALLOWED_QUERY_TYPES:
            return self.failure("Unsupported query type.")

        if parameters is None and not REQUIRED_PARAMETERS[query_type]:
            parameters = {}

        if not isinstance(parameters, dict):
            return self.failure("Invalid parameters format.")

        is_valid, error = self.validate_parameters(query_type, parameters)

        if not is_valid:
            return self.failure(error)

        return {
            "query_type": query_type,
            "parameters": parameters,
            "success": True,
            "error": None,
        }
