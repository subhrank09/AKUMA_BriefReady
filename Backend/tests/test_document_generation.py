
from extractor import extract_requirements
from document_generator import generate_document

client_request = """
I need an e-commerce website with payment integration,
an admin dashboard and user login.
The project must be completed within 10 days.
"""

# Extract requirements
extracted = extract_requirements(client_request)

# Generate project document
document = generate_document(
    raw_request=client_request,
    extracted_requirements=extracted
)

print("\nFINAL PROJECT REQUIREMENTS DOCUMENT:")
print(document.model_dump_json(indent=4))
