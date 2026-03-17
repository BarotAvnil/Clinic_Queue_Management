import PyPDF2

try:
    with open('api_docs.pdf', 'rb') as file:
        reader = PyPDF2.PdfReader(file)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        with open('extracted_text.txt', 'w', encoding='utf-8') as out_file:
            out_file.write(text)
    print("PDF extraction complete.")
except Exception as e:
    print(f"Error: {e}")
