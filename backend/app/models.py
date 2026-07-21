"""Pydantic data models defining the data contracts for the SyllabusSync API."""

from typing import List, Optional

from pydantic import BaseModel


class AcademicEvent(BaseModel):
    """Represents a single academic event extracted from a syllabus."""

    id: str
    title: str
    date: str
    type: str
    grade_weight: Optional[float] = None


class SyllabusParseResponse(BaseModel):
    """Wraps the parsed result returned to the frontend after syllabus processing."""

    filename: str
    events: List[AcademicEvent]