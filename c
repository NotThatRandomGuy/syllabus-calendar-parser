from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from app.models import SyllabusParseResponse, AcademicEvent

app = FastAPI(title="SyllabusSync API")

# Enable CORS for React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:5176"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "SyllabusSync API is running!"}

@app.post("/api/v1/parse", response_model=SyllabusParseResponse)
async def parse_syllabus(file: UploadFile = File(...)):
    mock_events = [
        AcademicEvent(id="1", title="Backend Integration Quiz", date="2026-08-01", type="Quiz"),
        AcademicEvent(id="2", title="Midterm Exam (Live Data)", date="2026-08-15", type="Exam"),
    ]
    return SyllabusParseResponse(filename=file.filename, events=mock_events)