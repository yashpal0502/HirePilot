class ContextBuilder:

    def build_context(self, documents):

        if not documents:
            return "No relevant information found in the HR policy documents."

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
