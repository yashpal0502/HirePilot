from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Literal
from uuid import UUID

CandidateStage = Literal[
    "applied",
    "screening",
    "interview",
    "technical_interview",
    "hr_interview",
    "selected",
    "rejected",
]


class CandidateCreate(BaseModel):
    job_id: UUID

    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: Optional[str] = None

    experience: Optional[float] = Field(default=0, ge=0)
    skills: List[str] = Field(default_factory=list)

    notice_period_days: Optional[int] = Field(default=None, ge=0)

    current_stage: CandidateStage = "applied"
    resume_url: Optional[str] = None


class CandidateUpdate(BaseModel):
    job_id: Optional[UUID] = None

    full_name: Optional[str] = Field(default=None, min_length=2, max_length=150)
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

    experience: Optional[float] = Field(default=None, ge=0)
    skills: Optional[List[str]] = None

    notice_period_days: Optional[int] = Field(default=None, ge=0)

    current_stage: Optional[CandidateStage] = None
    resume_url: Optional[str] = None
