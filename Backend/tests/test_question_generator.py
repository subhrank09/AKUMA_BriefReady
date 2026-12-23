
from extractor import extract_requirements
from gap_detector import detect_gaps
from question_generator import generate_questions

client_request = """
I need an e-commerce website with payment integration,
an admin dashboard and user login.
The project must be completed within 10 days.
"""

# Extract requirements
extracted = extract_requirements(client_request)

# Detect gaps
gaps = detect_gaps(client_request, extracted)

# Generate questions
questions = generate_questions(client_request, gaps)

print("\nClarification Questions:")

for index, question in enumerate(questions.questions, start=1):
    print(f"\n{index}. {question.question}")
    print("Related requirement:", question.related_requirement)
    print("Reason:", question.reason)
    print("Required:", question.is_required)
