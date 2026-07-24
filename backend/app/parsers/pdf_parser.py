"""Concrete PDF parser implementation inheriting from the base class."""

import io
import re
import uuid
from typing import List

import pdfplumber

from app.models import AcademicEvent
from app.parsers.base import BaseSyllabusParser


class PDFParser(BaseSyllabusParser):
    """Concrete parser that extracts academic events from PDF syllabus files."""

    def extract_text(self) -> str:
        """Extract raw text content from the uploaded PDF file bytes."""
        text = ""
        try:
            pdf_file = io.BytesIO(self.file_bytes)
            pdf_file.seek(0)

            with pdfplumber.open(pdf_file) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
        except Exception as e:
            print(f"Error reading PDF bytes: {e}")
        return text

    def parse_events(self) -> List[AcademicEvent]:
        """Parse the extracted text lines into AcademicEvent objects."""
        text = self.extract_text()
        events = []

        if not text.strip():
            return events

        # RegEx pattern for dates (YYYY-MM-DD or MM/DD/YYYY or M/D/YYYY)
        date_pattern = r"(\d{4}-\d{2}-\d{2}|\d{1,2}/\d{1,2}/\d{4})"
        
        lines = [line.strip() for line in text.split("\n") if line.strip()]
        current_title = ""

        for line in lines:
            date_match = re.search(date_pattern, line)

            if date_match:
                current_date = date_match.group(1)
                
                # If title was on the same line as the date
                if not current_title:
                    clean_line = re.sub(r"(?i)date:\s*", "", line)
                    current_title = clean_line.replace(current_date, "").strip()

                # Clean numbered prefix from title (e.g., "1. Quiz 1" -> "Quiz 1")
                if current_title:
                    current_title = re.sub(r"^\d+[\.\)]\s*", "", current_title).strip()

                # Fallback title if line only contained a date
                if not current_title:
                    current_title = "Academic Event"

                # Determine event category safely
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

                # Reset state
                current_title = ""

            else:
                # Capture line if it looks like an assignment title
                keywords = ["quiz", "assignment", "exam", "project", "lab", "homework", "midterm", "final"]
                if any(k in line.lower() for k in keywords) or re.match(r"^\d+[\.\)]", line):
                    current_title = line.strip()

        return events