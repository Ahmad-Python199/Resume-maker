import io
from typing import Optional


def parse_pdf(file_bytes: bytes) -> str:
    """
    Extract plain text from a PDF file using pdfplumber.
    Returns the extracted text string.
    """
    try:
        import pdfplumber

        text_parts = []
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(page_text)

        extracted = "\n".join(text_parts).strip()
        if not extracted:
            raise ValueError("No text could be extracted from the PDF.")
        return extracted

    except ImportError:
        raise RuntimeError("pdfplumber is not installed. Run: pip install pdfplumber")
    except Exception as e:
        raise ValueError(f"Failed to parse PDF: {str(e)}")


def parse_docx(file_bytes: bytes) -> str:
    """
    Extract plain text from a DOCX file using python-docx.
    Returns the extracted text string.
    """
    try:
        from docx import Document

        doc = Document(io.BytesIO(file_bytes))
        paragraphs = [para.text for para in doc.paragraphs if para.text.strip()]
        extracted = "\n".join(paragraphs).strip()

        if not extracted:
            raise ValueError("No text could be extracted from the DOCX file.")
        return extracted

    except ImportError:
        raise RuntimeError("python-docx is not installed. Run: pip install python-docx")
    except Exception as e:
        raise ValueError(f"Failed to parse DOCX: {str(e)}")


def parse_resume(filename: str, file_bytes: bytes) -> str:
    """
    Auto-detect file type and extract text.
    Supports PDF and DOCX formats.
    """
    filename_lower = filename.lower()

    if filename_lower.endswith(".pdf"):
        return parse_pdf(file_bytes)
    elif filename_lower.endswith(".docx"):
        return parse_docx(file_bytes)
    else:
        raise ValueError("Unsupported file type. Please upload a PDF or DOCX file.")
