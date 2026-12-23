from schemas import RequestClassification

result = RequestClassification(
    category="web_development",
    complexity="medium",
    urgency="high",
    confidence=0.9,
    reasoning="Client requested an e-commerce website."
)

print(result.model_dump())