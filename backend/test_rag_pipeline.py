from app.ai.rag.rag_pipeline import RAGPipeline
from app.ai.rag.chroma_store import ChromaVectorStore

# Check ChromaDB directly
store = ChromaVectorStore()

print("\nCHROMADB INFORMATION:")
print(store.get_collection_info())


# Test direct similarity search
query = "How many paid sick days do full-time employees receive?"

print("\nDIRECT SEARCH:")

direct_results = store.search(query, k=4)

print("Direct results:", len(direct_results))


# Test LangChain retriever
rag = RAGPipeline(top_k=4)

print("\nRETRIEVER SEARCH:")

retrieved_documents = rag.retriever.retrieve(query)

print("Retriever results:", len(retrieved_documents))


for document in retrieved_documents:

    print("\nSource:", document.metadata.get("source"))
    print("Page:", document.metadata.get("page"))
    print("Content:", document.page_content[:300])
