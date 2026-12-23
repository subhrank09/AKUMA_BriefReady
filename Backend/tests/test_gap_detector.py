
from extractor import extract_requirements
from gap_detector import detect_gaps

client_request = """
I need an e-commerce website with payment integration,
an admin dashboard and user login.
The project must be completed within 10 days.
"""

# First extract requirements
extracted = extract_requirements(client_request)

# Then detect gaps
gaps = detect_gaps(client_request, extracted)

print("\nGap Detection Result:")
print(gaps.model_dump_json(indent=4))
