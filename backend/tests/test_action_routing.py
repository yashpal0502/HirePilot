import pytest

from app.ai.query_classifier import QueryClassifier

classifier = QueryClassifier()


@pytest.mark.parametrize(
    "question",
    [
        "Move Rahul Sharma to interview",
        "move amit to the technical interview round.",
        "Can you please promote Neha to HR interview?",
        "Reject Priya Sharma",
        "Please hire Amit",
    ],
)
def test_stage_commands_are_recruitment(question):
    assert classifier.match_rules(question) == "recruitment"


@pytest.mark.parametrize(
    "question",
    [
        "Move to remote work",
        "Reject sick leave",
        "How do I write a good job description?",
        "Select the best interview questions",
    ],
)
def test_other_sentences_are_not_treated_as_commands(question):
    assert classifier.match_rules(question) != "recruitment"
