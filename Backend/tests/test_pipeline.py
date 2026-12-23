
from pipeline import process_project_request

client_request = """
I need an e-commerce website with payment integration,
an admin dashboard and user login.
The project must be completed within 10 days.
"""

result = process_project_request(client_request)

print("\n========== CLASSIFICATION ==========")
print(result["classification"].model_dump_json(indent=4))

print("\n========== EXTRACTED REQUIREMENTS ==========")
print(result["extracted_requirements"].model_dump_json(indent=4))

print("\n========== DETECTED GAPS ==========")
print(result["gaps"].model_dump_json(indent=4))

print("\n========== CLARIFICATION QUESTIONS ==========")
print(result["clarification_questions"].model_dump_json(indent=4))

print("\n========== INITIAL PROJECT DOCUMENT ==========")
print(result["initial_document"].model_dump_json(indent=4))
