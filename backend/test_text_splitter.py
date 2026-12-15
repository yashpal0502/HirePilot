from app.ai.rag.text_splitter import TextSplitterService

from langchain_core.documents import Document


def main():

    splitter = TextSplitterService(chunk_size=300, chunk_overlap=50)

    text = """
    Section 1: Annual Leave

    Employees are entitled to 20 days of annual
    paid leave every calendar year. Employees must
    submit their leave applications in advance.

    Section 2: Maternity Leave

    Eligible employees are entitled to maternity
    leave according to the company's HR policy.

    Section 3: Attendance Policy

    Employees must maintain regular attendance
    and follow the company's attendance guidelines.
    """

    # Split raw text
    chunks = splitter.split_text(text)

    print("\nRAW TEXT CHUNKS\n")

    for index, chunk in enumerate(chunks):

        print(f"\nChunk {index + 1}")
        print("-" * 50)
        print(chunk)
        print("Characters:", len(chunk))

    # Test document splitting and metadata
    document = Document(
        page_content=text, metadata={"source": "hr_policy.pdf", "page": 1}
    )

    document_chunks = splitter.split_documents([document])

    print("\nDOCUMENT CHUNKS\n")

    for index, chunk in enumerate(document_chunks):

        print(f"\nChunk {index + 1}")
        print("Content:", chunk.page_content)
        print("Metadata:", chunk.metadata)


if __name__ == "__main__":
    main()
