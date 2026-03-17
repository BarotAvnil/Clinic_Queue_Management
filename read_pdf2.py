import fitz

try:
    doc = fitz.open('api_docs.pdf')
    text = ""
    for page in doc:
        text += page.get_text() + "\n"
    with open('extracted_text.txt', 'w', encoding='utf-8') as out_file:
        out_file.write(text)
    print("PDF extraction complete using PyMuPDF.")
except Exception as e:
    print(f"Error: {e}")
