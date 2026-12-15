from app.ai.rag.document_loader import PDFDocumentLoader
from app.ai.rag.text_splitter import TextSplitterService
from app.ai.rag.chroma_store import ChromaVectorStore

from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

pdf_path = BASE_DIR / "data" / "hr_policy.pdf"

# 1. Load PDF
loader = PDFDocumentLoader()

documents = loader.load_pdf(pdf_path)

print(f"Pages extracted: {len(documents)}")


# 2. Split documents into chunks
splitter = TextSplitterService(chunk_size=1000, chunk_overlap=200)

chunks = splitter.split_documents(documents)

print(f"Total chunks: {len(chunks)}")


# 3. Initialize ChromaDB
vector_store = ChromaVectorStore()


# 4. Store documents
ids = vector_store.add_documents(chunks)

print(f"Documents stored: {len(ids)}")


# 5. Perform semantic search
query = "How many paid sick days do full-time employees receive?"

print("\nSearching for:", query)

results = vector_store.search_with_scores(query=query, k=4)


# 6. Display results
for index, (document, score) in enumerate(results, start=1):

    print(f"\n--- Result {index} ---")

    print("Source:", document.metadata.get("source"))

    print("Page:", document.metadata.get("page"))

    print("Distance Score:", score)

    print("Content:")

    print(document.page_content)
