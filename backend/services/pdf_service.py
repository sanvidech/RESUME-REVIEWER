import fitz  # PyMuPDF
from io import BytesIO

def parse_pdf(file_bytes: bytes) -> dict:
    """Extracts text and performs basic ATS compatibility checks using PyMuPDF."""
    text = ""
    ats_warnings = []
    try:
        pdf_document = fitz.open(stream=file_bytes, filetype="pdf")
        has_images = False
        for page_num in range(pdf_document.page_count):
            page = pdf_document.load_page(page_num)
            text += page.get_text()
            
            # Check for images (ATS systems struggle with images)
            if page.get_images() and not has_images:
                has_images = True
                ats_warnings.append("Images detected. Many ATS systems cannot parse text embedded in images.")
                
        pdf_document.close()
    except Exception as e:
        print(f"Error extracting text from PDF: {e}")
        return {"text": "", "ats_warnings": ["Could not parse PDF completely."]}
        
    return {"text": text, "ats_warnings": ats_warnings}
