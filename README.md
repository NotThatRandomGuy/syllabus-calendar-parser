# syllabus-calendar-parser

A full-stack application that parses PDF and DOCX syllabi into structured calendar events and exports .ics files.

---

## Features

* File Support: Upload both .pdf and .docx syllabi.
* Smart Parsing: Automatically extracts assignment dates, quizzes, exams, labs, and projects.
* Verification Sandbox: Review, edit, or delete extracted events before finalizing your schedule.
* Calendar View: Interactive month view powered by FullCalendar.
* iCal Export: Export your final schedule directly into standard .ics format compatible with Google Calendar, Apple Calendar, and Outlook.

---

## Project Structure

syllabus-calendar-parser/
|-- backend/          # FastAPI server & parsing logic
|-- frontend/         # React + Vite UI
|-- .gitignore        # Git ignore rules
`-- README.md         # Documentation

---

## Getting Started

### 1. Prerequisites
* Python 3.10+
* Node.js 18+ and npm

---

### 2. Backend Setup

1. Navigate to the backend directory:
   cd backend

2. Install dependencies:
   pip install -r requirements.txt

3. Start the FastAPI development server:
   python -m uvicorn app.main:app --reload

   The backend API will run on http://127.0.0.1:8000.

---

### 3. Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   cd frontend

2. Install dependencies:
   npm install

3. Ensure you have a .env file in the frontend/ directory with the following content:
   VITE_API_BASE_URL=http://127.0.0.1:8000

4. Start the Vite dev server:
   npm run dev

   Open http://localhost:5173 in your browser.

---

## Tech Stack

* Frontend: React, Vite, Tailwind CSS, FullCalendar
* Backend: Python, FastAPI, Uvicorn, Pydantic
* Parsers: pdfplumber (PDF extraction), python-docx (DOCX paragraph & table extraction)
