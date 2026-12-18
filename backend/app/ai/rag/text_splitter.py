from langchain_text_splitters import RecursiveCharacterTextSplitter


class TextSplitterService:

    def __init__(self, chunk_size: int = 1000, chunk_overlap: int = 200):

        self.splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
            length_function=len,
            add_start_index=True,  # lets chunks be re-read in page order
            separators=["\n\n", "\n", " ", ""],
        )

    def split_text(self, text: str) -> list[str]:

        if not text or not text.strip():
            return []

        return self.splitter.split_text(text)

    def split_documents(self, documents):

        if not documents:
            return []

        return self.splitter.split_documents(documents)
