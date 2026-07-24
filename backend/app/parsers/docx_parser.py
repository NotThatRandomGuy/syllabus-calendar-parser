"""Concrete DOCX parser implementation inheriting from the base class."""

import io
import re
import uuid
from typing import List

from docx import Document

from app.models import AcademicEvent
from app.parsers.base import BaseSyllabusParser


class DocxParser(BaseSyllabusParser):
    """Concrete parser that extracts academic events from DOCX syllabus files."""

    def extract_text(self) -> str:
        """Extract raw text content from paragraphs AND tables in a DOCX file."""
        text = ""
        try:
            docx_file = io.BytesIO(self.file_bytes)
            docx_file.seek(0)
            doc = Document(docx_file)

            # Extract regular paragraphs
            for paragraph in doc.paragraphs:
                if paragraph.text.strip():
                    text += paragraph.text + "\n"

            # Extract table cells (where schedules usually live)
            for table in doc.tables:
                for row in table.rows:
                    row_text = " ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                    if row_text:
                        text += row_text + "\n"

        except Exception as e:
            print(f"Error reading DOCX bytes: {e}")
        return text

    def parse_events(self) -> List[AcademicEvent]:
        """Parse the extracted text lines into AcademicEvent objects."""
        text = self.extract_text()
        events = []

        if not text.strip():
            return events

        date_pattern = r"(\d{4}-\d{2}-\d{2}|\d{1,2}/\d{1,2}/\d{4})"
        lines = [line.strip() for line in text.split("\n") if line.strip()]
        current_title = ""

        for line in lines:
            date_match = re.search(date_pattern, line)

            if date_match:
                current_date = date_match.group(1)

                if not current_title:
                    clean_line = re.sub(r"(?i)date:\s*", "", line)
                    current_title = clean_line.replace(current_date, "").strip()

                if current_title:
                    current_title = re.sub(r"^\d+[\.\)]\s*", "", current_title).strip()

                if not current_title:
                    current_title = "Academic Event"

                title_lower = current_title.lower()
                event_type = "Other"
                if "quiz" in title_lower:
                    event_type = "Quiz"
                elif any(k in title_lower for k in ["exam", "midterm", "final"]):
                    event_type = "Exam"
                elif any(k in title_lower for k in ["assignment", "homework"]):
                    event_type = "Homework"
                elif "project" in title_lower:
                    event_type = "Project"
                elif "lab" in title_lower:
                    event_type = "Lab"

                events.append(
                    AcademicEvent(
                        id=str(uuid.uuid4())[:8],
                        title=current_title,
                        date=current_date,
                        type=event_type,
                    )
                )

                current_title = ""

            else:
                keywords = ["quiz", "assignment", "exam", "project", "lab", "homework", "midterm", "final"]
                if any(k in line.lower() for k in keywords) or re.match(r"^\d+[\.\)]", line):
                    current_title = line.strip()

        return events