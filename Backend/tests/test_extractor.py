
from extractor import extract_requirements

client_request = """
I need an e-commerce website with payment integration,
an admin dashboard and user login.
The project must be completed within 10 days.
"""

result = extract_requirements(client_request)

print("\nRequirement Extraction Result:")
print(result.model_dump_json(indent=4))
