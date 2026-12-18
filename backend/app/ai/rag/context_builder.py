class ContextBuilder:

    def build_context(self, documents):

        if not documents:
            return "No relevant information found in the HR policy documents."

        # Group chunks by page (most relevant page first) and read the
        # chunks of each page in document order.
        page_rank = {}

        for document in documents:
            page_rank.setdefault(
                (document.metadata.get("source"), document.metadata.get("page")),
                len(page_rank),
            )

        documents = sorted(
            documents,
            key=lambda d: (
                page_rank[(d.metadata.get("source"), d.metadata.get("page"))],
                d.metadata.get("start_index", 0),
            ),
        )

        context_parts = []

        for index, document in enumerate(documents, start=1):

            source = document.metadata.get("source", "Unknown source")

            page = document.metadata.get("page", "Unknown page")

            content = document.page_content

            formatted_content = f"""
                                [Document {index}]
                                Source: {source}
                                Page: {page}

                                Content:
                                {content}
                                """

            context_parts.append(formatted_content)

        return "\n\n".join(context_parts)
