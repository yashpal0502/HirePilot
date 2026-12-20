from typing import Literal, Optional
from uuid import UUID

from pydantic import BaseModel, Field

# Allowed recruitment action types
ActionType = Literal["update_candidate_stage"]


# Allowed candidate hiring stages
CandidateStage = Literal[
    "applied",
    "screening",
    "interview",
    "technical_interview",
    "hr_interview",
    "selected",
    "rejected",
]


# Natural language request from recruiter
class RecruitmentActionRequest(BaseModel):
    message: str = Field(
        min_length=3,
        max_length=1000,
        description="Recruiter's natural language recruitment action request",
    )


# Expected structured output from AI parser
class CandidateStageActionIntent(BaseModel):
    action_type: ActionType

    candidate_name: str = Field(min_length=2, max_length=150)

    target_stage: CandidateStage


# Data required when creating a pending action
class PendingActionCreate(BaseModel):
    candidate_id: UUID

    action_type: ActionType

    old_value: dict

    new_value: dict


# Response returned after creating a proposal
class PendingActionResponse(BaseModel):
    id: UUID
    candidate_id: UUID
    action_type: str
    old_value: Optional[dict] = None
    new_value: dict
    status: str
    proposed_by: Optional[UUID] = None
    created_at: Optional[str] = None
