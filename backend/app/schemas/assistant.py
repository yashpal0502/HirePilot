from pydantic import BaseModel, Field
from typing import List


class AssistantRequest(BaseModel):
    question: str = Field(
        min_length=3, max_length=1000, description="Question asked by the recruiter"
    )


class SourceDocument(BaseModel):
    source: str
    page: int


class AssistantResponse(BaseModel):
    question: str
    answer: str
    sources: List[SourceDocument] = Field(default_factory=list)


class RecruitmentQueryRequest(BaseModel):

    query_type: str = Field(description="Type of structured recruitment query")

    stage: str | None = None

    skill: str | None = None

    job_id: str | None = None
