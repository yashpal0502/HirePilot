from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import UUID
from pydantic import EmailStr

from app.schemas.candidate import CandidateStage


class CandidateImportItem(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: Optional[str] = None
    experience: Optional[float] = Field(default=0, ge=0)
    skills: List[str] = Field(default_factory=list)
    notice_period_days: Optional[int] = Field(default=None, ge=0)
    current_stage: CandidateStage = "applied"
    resume_url: Optional[str] = None


class CandidateImportRequest(BaseModel):
    job_id: UUID
    candidates: List[CandidateImportItem] = Field(min_length=1)
