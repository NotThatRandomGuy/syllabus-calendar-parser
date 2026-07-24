import pathlib

main_path = pathlib.Path(r'c:\Users\Enrique Espinosa\Documents\Syllabus Parser\syllabus-calendar-parser\backend\app\main.py')

content = '''from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.models import SyllabusParseResponse
from app.parsers.pdf_parser import PDFParser
from app.parsers.docx_parser import DocxParser
import traceback

app = FastAPI(title='SyllabusSync API')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

@app.get('/')
def read_root():
    return {'message': 'SyllabusSync API is running!'}

@app.post('/api/v1/parse', response_model=SyllabusParseResponse)
async def parse_syllabus(file: UploadFile = File(...)):
    try:
        file_bytes = await file.read()
        filename = file.filename or ''
        ext = filename.lower().rsplit('.', 1)[-1] if '.' in filename else ''

        if ext == 'docx':
            parser = DocxParser(file_bytes, filename)
        else:
            parser = PDFParser(file_bytes, filename)

        events = parser.parse_events()
        return SyllabusParseResponse(filename=file.filename, events=events)
    except Exception as e:
        print('\n' + '='*50)
        print('PARSER ERROR TRACEBACK:')
        traceback.print_exc()
        print('='*50 + '\n')
        raise HTTPException(status_code=500, detail=str(e))
'''

main_path.write_text(content, encoding='utf-8')
print('main.py done')
