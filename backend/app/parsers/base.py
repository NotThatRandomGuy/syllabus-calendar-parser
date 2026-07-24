"""Abstract base class defining the OOP interface for all syllabus parsers."""

import pdfplumber
from abc import ABC, abstractmethod
from typing import List

from app.models import AcademicEvent


class BaseSyllabusParser(ABC):
    """Abstract base class that enforces a consistent interface for every parser implementation."""
    
    def __init__(self, file_bytes: bytes, filename: str) -> None:
        # Storing the raw file bytes and filename for use by concrete subclasses.
        self.file_bytes = file_bytes
        self.filename = filename
        self.new_table_data = []

    @abstractmethod
    def extract_text(self) -> str:
        """Extract raw text content from the uploaded file bytes."""
        # trying to extract the table, I think this is where the miscomm came from 
        with pdfplumber.open(...) as pdf:
            self.new_table_data = []
            for p in pdf.pages:
                for t in p.extract_tables():
                    for r in t:
                        self.new_table_data.append(r)

    @abstractmethod
    def parse_events(self) -> List[AcademicEvent]:
        """Parse the extracted text into a list of AcademicEvent objects."""
        events = []
        # taking the table rows and inputting them into an event for the model
        for row in self.new_table_data:
            real_assign = AcademicEvent(
                id=row[0], 
                title=row[1], 
                date=row[2], 
                type=row[3]
                )
            events.append(real_assign)
        return events