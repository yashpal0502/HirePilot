import re

from app.ai.llm_service import LLMService

import logging

logger = logging.getLogger(__name__)

CLASSIFICATION_PROMPT = """
You are an intent classification system
for HirePilot, an AI recruitment assistant.

Classify the user's question into exactly one
of the following categories:

1. recruitment
2. hr_policy
3. general

RECRUITMENT:
Requests to list, count, search or filter live candidate,
applicant or job data, and requests to change a
candidate's hiring stage.

Examples:
- How many candidates do I have?
- Show all open jobs.
- Show me the open positions.
- Find candidates with Python skills.
- Who applied for the Data Analyst role?
- How many candidates are in the interview stage?
- Move Rahul Sharma to interview.
- Reject Priya Sharma.

HR_POLICY:
Questions about company policies, employee benefits,
leave, rules and procedures.

Examples:
- How many paid sick leaves are available?
- What is the notice period policy?
- What is the leave carry-forward policy?
- Is working from home allowed?

GENERAL:
Greetings, questions about the assistant itself,
general advice, and anything else.

Examples:
- Hello, how are you?
- What can you help me with?
- How do I write a good job description?
- What is the capital of France?

RULES:
- A question about a company rule is hr_policy, even if it
  mentions candidates or employees.
- Asking for data about candidates or jobs is recruitment,
  even if it mentions leave or notice period as a filter.

Return ONLY one category:
recruitment, hr_policy, or general.

Do not provide explanations.
Do not answer the user's question.

USER QUESTION:
{question}
"""

# Keyword rules for obvious questions. Used only when exactly ONE intent
# matches; if both or neither match, the LLM decides.
RULES = {
    "recruitment": re.compile(
        r"\b(candidates?|applicants?|resumes?|cvs?"
        r"|(open|active|current|available) (jobs?|positions?|roles?|openings?)"
        r"|(jobs?|positions?|roles?|openings?) (are |is )?(currently |still )?(open|available)"
        r"|job (openings?|postings?)|vacanc(y|ies))\b",
        re.IGNORECASE,
    ),
    "hr_policy": re.compile(
        r"\b(leaves?|sick|vacation|pto|holidays?|notice period|polic(y|ies)"
        r"|benefits?|probation|maternity|paternity|parental|overtime"
        r"|reimburse\w*|handbook|harassment|work(ing)? from home|remote work)\b",
        re.IGNORECASE,
    ),
}

# Commands that change a candidate's stage, such as
# "Move Rahul to interview" or "Please reject Priya Sharma".
ACTION_PATTERN = re.compile(
    # The sentence may start politely: "can you please ..."
    r"^\s*(?:(?:can|could) you\s+)?(?:please\s+)?" r"(?:"
    # 1) move <name or email> to <stage>
    r"(?:move|promote|shift|advance)\s+.+?\s+to\s+(?:the\s+)?"
    r"(?:applied|screening|(?:(?:technical|hr)[ _])?interview|selected|rejected)"
    r"(?:\s+(?:stage|round))?"
    r"|"
    # 2) reject / select / hire <name or email>
    r"(?:reject|select|hire)\s+(?!(?:a|an|the)\b)"
    r"(?:[\w.+-]+@[\w.-]+|[a-z.'-]+(?:\s+[a-z.'-]+){0,2})"
    r")"
    r"\s*[.!?]?\s*$",
    re.IGNORECASE,
)

INTENT_PATTERN = re.compile(r"\b(recruitment|hr[_ ]policy|general)\b")


def parse_intent(text: str) -> str | None:
    """
    Find the label in the model output, so "Recruitment." or "**hr_policy**"
    still work. Returns None if there is no label or more than one.
    """

    found = {m.replace(" ", "_") for m in INTENT_PATTERN.findall(text.lower())}

    return found.pop() if len(found) == 1 else None


class QueryClassifier:

    def __init__(self, use_rules: bool = True):

        self.llm_service = LLMService()

        self.use_rules = use_rules

    def match_rules(self, question: str) -> str | None:

        hits = [name for name, rule in RULES.items() if rule.search(question)]

        # A stage-change command is recruitment work, unless it also
        # mentions a policy topic (for example "reject sick leave").
        if "hr_policy" not in hits and ACTION_PATTERN.search(question):
            return "recruitment"

        return hits[0] if len(hits) == 1 else None

    async def classify_detailed(self, question: str) -> dict:
        """Intent plus how it was decided (rules / llm / fallback) and raw LLM text."""

        question = (question or "").strip()

        if not question:
            return {"intent": "general", "method": "empty", "raw": ""}

        if self.use_rules:

            intent = self.match_rules(question)
            logger.info("Rule-based intent: %s", intent)

            if intent:
                return {"intent": intent, "method": "rules", "raw": ""}

        raw = await self.llm_service.generate_response(
            prompt=CLASSIFICATION_PROMPT.format(question=question),
            system_prompt=(
                "You are a precise intent classifier. "
                "Return only the requested category."
            ),
        )

        intent = parse_intent(raw)
        logger.info("Raw LLM classification: %s", raw)
        logger.info("Parsed LLM intent: %s", intent)

        if intent is None:
            return {"intent": "general", "method": "fallback", "raw": raw}

        return {"intent": intent, "method": "llm", "raw": raw}

    async def classify(self, question: str) -> str:

        return (await self.classify_detailed(question))["intent"]
