import pathlib

p = pathlib.Path(r'c:\Users\Enrique Espinosa\Documents\Syllabus Parser\syllabus-calendar-parser\backend\app\parsers\docx_parser.py')
t = p.read_text(encoding='utf-8')

# Fix module docstring
t = t.replace('Concrete DOCX parser implementation inheriting from the base class.', '" Concrete DOCX parser implementation inheriting from the base class.')

# Fix class docstring
t = t.replace('    Concrete parser that extracts academic events from DOCX syllabus files.', '    Concrete parser that extracts academic events from DOCX syllabus files.')

# Fix method docstrings
t = t.replace('        Extract raw text content from the uploaded DOCX file bytes.', '        Extract raw text content from the uploaded DOCX file bytes.')
t = t.replace('        Parse the extracted text lines into AcademicEvent objects.', '        Parse the extracted text lines into AcademicEvent objects.')

p.write_text(t, encoding='utf-8')
print('Fixed docstrings')
