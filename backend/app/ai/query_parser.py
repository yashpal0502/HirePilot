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
    "search_candidates",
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
    "search_candidates": set(),
}

# Parameters that may be left out
OPTIONAL_PARAMETERS = {
    "search_candidates": {"skill", "stage", "max_notice_days"},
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

6. search_candidates
   Use this for notice period or joining time, or when
   two or more filters are combined.
   Parameters (include only the ones mentioned):
   {"skill": "skill_name", "stage": "stage_name", "max_notice_days": number}
   Stages: applied, screening, interview, technical_interview,
   hr_interview, selected, rejected
   Example: "Python candidates who can join within 30 days"
   gives {"skill": "Python", "max_notice_days": 30}
   "Immediate joiners" gives {"max_notice_days": 0}
   "Who can join soon?" gives {"max_notice_days": 30}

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
        optional = OPTIONAL_PARAMETERS.get(query_type, set())
        unexpected = parameters.keys() - required - optional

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

        # Validate search filters
        if query_type == "search_candidates":
            return self.validate_search(parameters)

        # Validate job title
        if query_type == "get_candidates_for_job":

            title = parameters["job_title"]

            if not isinstance(title, str) or not title.strip():
                return False, "Job title cannot be empty."

            parameters["job_title"] = title.strip()

        return True, None

    def validate_search(self, parameters: dict) -> tuple[bool, str | None]:

        # Drop filters the LLM left empty. Small models may send
        # the text "None" or "null" instead of leaving the filter out.
        for key in list(parameters):
            if str(parameters[key]).strip().lower() in ("", "none", "null"):
                del parameters[key]

        if not parameters:
            return False, "Give at least one of: skill, stage or notice period."

        if "skill" in parameters:
            parameters["skill"] = str(parameters["skill"]).strip()

        if "stage" in parameters:
            stage = str(parameters["stage"]).strip().lower().replace(" ", "_")

            if stage not in ALLOWED_STAGES:
                return False, f"Invalid candidate stage: {stage}"

            parameters["stage"] = stage

        if "max_notice_days" in parameters:
            days = str(parameters["max_notice_days"]).strip()

            if not days.isdecimal():
                return False, "Notice period must be a number of days."

            parameters["max_notice_days"] = int(days)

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

        # Small models sometimes pick a one-filter query but send more
        # filters. Use the combined search for those.
        if query_type in ("find_candidates_by_skill", "count_candidates_by_stage"):
            extra = parameters.keys() - REQUIRED_PARAMETERS[query_type]

            if extra & OPTIONAL_PARAMETERS["search_candidates"]:
                query_type = "search_candidates"

        is_valid, error = self.validate_parameters(query_type, parameters)

        if not is_valid:
            return self.failure(error)

        return {
            "query_type": query_type,
            "parameters": parameters,
            "success": True,
            "error": None,
        }
