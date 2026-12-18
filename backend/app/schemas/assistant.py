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
