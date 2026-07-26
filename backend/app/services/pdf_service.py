import os
import re
from typing import List, Dict, Any
import fitz  # PyMuPDF
import pdfplumber

class PDFService:
    @staticmethod
    def extract_text_pymupdf(file_path: str) -> str:
        """Extracts text from a PDF file using PyMuPDF (very fast)."""
        doc = fitz.open(file_path)
        text = ""
        for page in doc:
            text += page.get_text() + "\n"
        return text

    @staticmethod
    def extract_text_pdfplumber(file_path: str) -> str:
        """Extracts text from a PDF file using pdfplumber (better with layouts)."""
        text = ""
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        return text

    def extract_text(self, file_path: str) -> str:
        """Tries PyMuPDF first, falls back to pdfplumber if empty."""
        text = self.extract_text_pymupdf(file_path)
        if not text.strip():
            text = self.extract_text_pdfplumber(file_path)
        return self.clean_text(text)

    @staticmethod
    def clean_text(text: str) -> str:
        """Cleans extracted text by normalizing spaces and newlines."""
        # Replace multiple spaces with a single space
        text = re.sub(r'[ \t]+', ' ', text)
        # Replace multiple newlines with double newlines (paragraphs)
        text = re.sub(r'\n\s*\n', '\n\n', text)
        return text.strip()

    @staticmethod
    def chunk_text(text: str, chunk_size: int = 1500, overlap: int = 300) -> List[str]:
        """Splits text into overlapping chunks for vector embedding."""
        words = text.split()
        chunks = []
        
        i = 0
        while i < len(words):
            chunk_words = words[i:i + chunk_size]
            chunk_text = " ".join(chunk_words)
            chunks.append(chunk_text)
            # Advance index by chunk_size - overlap
            i += (chunk_size - overlap)
            if i >= len(words) or (chunk_size - overlap) <= 0:
                break
                
        return chunks

pdf_service = PDFService()
