import asyncio

from app.ai.rag.embedding_service import EmbeddingService


async def main():

    service = EmbeddingService()

    # Generate query embedding
    query = "What is the employee leave policy?"

    query_embedding = await service.generate_embedding(query)

    print("\nQuery Embedding:")
    print("Dimensions:", len(query_embedding))
    print("First 10 values:", query_embedding[:10])

    # Generate document embeddings
    documents = [
        "Employees receive annual paid leave.",
        "The company provides medical insurance.",
        "Employees must follow attendance rules.",
    ]

    document_embeddings = await service.generate_document_embeddings(documents)

    print("\nDocument Embeddings:")
    print("Number of documents:", len(document_embeddings))
    print("Dimensions:", len(document_embeddings[0]))


if __name__ == "__main__":
    asyncio.run(main())
