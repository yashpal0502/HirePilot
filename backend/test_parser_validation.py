from app.ai.query_parser import QueryParser

parser = QueryParser()

tests = [
    ("count_candidates", {}),
    ("count_candidates_by_stage", {"stage": "INTERVIEW"}),
    ("count_candidates_by_stage", {}),
    ("count_candidates_by_stage", {"stage": "random"}),
    ("find_candidates_by_skill", {"skill": "Python"}),
    ("find_candidates_by_skill", {"skill": ""}),
    ("count_candidates", {"unexpected": "value"}),
    ("get_candidates_for_job", {"job_id": "invalid-id"}),
    ("get_candidates_for_job", {"job_id": "550e8400-e29b-41d4-a716-446655440000"}),
]

for query_type, parameters in tests:

    valid, error = parser.validate_parameters(query_type, parameters)

    print(f"\nQuery: {query_type}")
    print(f"Parameters: {parameters}")
    print(f"Valid: {valid}")
    print(f"Error: {error}")
    print("-" * 50)
