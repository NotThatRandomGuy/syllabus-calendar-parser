"""Abstract base class defining the OOP interface for all syllabus parsers."""

from abc import ABC, abstractmethod
from typing import List

from app.models import AcademicEvent


class BaseSyllabusParser(ABC):
    """Abstract base class that enforces a consistent interface for every parser implementation."""

    def __init__(self, file_bytes: bytes, filename: str) -> None:
        # Storing the raw file bytes and filename for use by concrete subclasses.
        self.file_bytes = file_bytes
        self.filename = filename

    @abstractmethod
    def extract_text(self) -> str:
        """Extract raw text content from the uploaded file bytes."""
        pass

    @abstractmethod
    def parse_events(self) -> List[AcademicEvent]:
        """Parse the extracted text into a list of AcademicEvent objects."""
        pass