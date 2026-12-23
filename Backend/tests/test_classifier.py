
from classifier import classify_request

client_request = """
I need an e-commerce website with payment
integration, an admin dashboard and user login.
The project must be completed within 10 days.
"""

result = classify_request(client_request)

print("\nClassification Result:")
print(result.model_dump_json(indent=4))
