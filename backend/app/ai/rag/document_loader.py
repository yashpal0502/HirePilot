import re
from pathlib import Path

from pypdf import PdfReader
from langchain_core.documents import Document


class PDFDocumentLoader:

    def clean_text(self, text: str) -> str:
        """
        Clean extracted PDF text while preserving
        paragraph boundaries.
        """

        text = text.replace("\x00", "")

        # Remove unnecessary spaces and tabs.
        text = re.sub(r"[ \t]+", " ", text)

        # Avoid excessive blank lines.
        text = re.sub(r"\n{3,}", "\n\n", text)

        return text.strip()

    def load_pdf(self, file_path: str) -> list[Document]:
        """
        Extract text from a PDF page by page.

        Each page becomes a LangChain Document
        with source filename and page number metadata.
        """

        path = Path(file_path)

        if not path.exists():
            raise FileNotFoundError(f"PDF file not found: {file_path}")

        if path.suffix.lower() != ".pdf":
            raise ValueError("Only PDF files are supported.")

        reader = PdfReader(str(path))

        documents = []

        for page_number, page in enumerate(reader.pages, start=1):

            extracted_text = page.extract_text() or ""

            cleaned_text = self.clean_text(extracted_text)

            # Skip pages without extractable text.
            if not cleaned_text:
                continue

            document = Document(
                page_content=cleaned_text,
                metadata={"source": path.name, "page": page_number},
            )

            documents.append(document)

        return documents
