import re
from collections import Counter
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

    def extract_page_text(self, page) -> str:
        """
        Layout mode keeps each table row on one line, so values stay
        next to their row label. Falls back for older pypdf versions.
        """

        try:
            return page.extract_text(extraction_mode="layout") or ""
        except TypeError:
            return page.extract_text() or ""

    def remove_repeated_lines(self, page_texts: list[str]) -> list[str]:
        """
        Remove headers and footers.

        A line that repeats on many pages (ignoring digits), such as
        "Company | Handbook" or "Page 12", is boilerplate that only
        adds noise to every chunk.
        """

        if len(page_texts) < 5:
            return page_texts

        def normalize(line):
            return re.sub(r"\d+", "#", re.sub(r"\s+", " ", line)).strip()

        counts = Counter()

        for text in page_texts:
            counts.update({normalize(l) for l in text.splitlines() if l.strip()})

        limit = 0.4 * len(page_texts)

        return [
            "\n".join(
                line
                for line in text.splitlines()
                if not line.strip() or counts[normalize(line)] <= limit
            )
            for text in page_texts
        ]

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

        page_texts = [self.extract_page_text(page) for page in reader.pages]

        page_texts = self.remove_repeated_lines(page_texts)

        documents = []

        for page_number, extracted_text in enumerate(page_texts, start=1):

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
