from app.ai.rag.document_loader import PDFDocumentLoader
from app.ai.rag.text_splitter import TextSplitterService

from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent


def main():

    pdf_path = BASE_DIR / "data" / "hr_policy.pdf"

    # Step 1: Load PDF
    loader = PDFDocumentLoader()

    documents = loader.load_pdf(pdf_path)

    print("Total extracted pages:", len(documents))

    # Step 2: Display extracted pages
    for document in documents:

        print("\nSource:", document.metadata["source"])
        print("Page:", document.metadata["page"])

        print("Content:")
        print(document.page_content[:300])

    # Step 3: Split extracted documents
    splitter = TextSplitterService(chunk_size=1000, chunk_overlap=200)

    chunks = splitter.split_documents(documents)

    print("\nTotal chunks generated:", len(chunks))

    # Step 4: Display chunks
    for index, chunk in enumerate(chunks):

        print(f"\nChunk {index + 1}")

        print("Metadata:", chunk.metadata)

        print("Content:")
        print(chunk.page_content[:200])


if __name__ == "__main__":
    main()
