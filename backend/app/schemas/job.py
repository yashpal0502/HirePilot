# Validate incoming data

from pydantic import BaseModel, Field
from typing import Literal, Optional
from uuid import UUID


class JobCreate(BaseModel):
    title: str = Field(min_length=2, max_length=150)
    department: str
    location: str
    description: str

    status: Literal["open", "closed", "on_hold"] = "open"


class JobUpdate(BaseModel):
    title: Optional[str] = None
    department: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None

    status: Optional[Literal["open", "closed", "on_hold"]] = None
