from openai import OpenAI
from config import GROQ_API_KEY, MODEL_NAME

client = OpenAI(
    api_key=GROQ_API_KEY,
    base_url="https://api.groq.com/openai/v1"
)



response = client.chat.completions.create(
    model=MODEL_NAME,
    messages=[
        {
            "role": "user",
            "content": """
            Classify this client request:

            I need an e-commerce website with payment
            integration and an admin dashboard within 10 days.

            Return only JSON with:
            category, complexity, urgency.
            """
        }
    ],
    max_completion_tokens=1024,
    reasoning_effort="low",
    
)

print("Model response:")
print(response.choices[0].message.content)

print("API connection successful!")

print("Full response:")
print(response)

print("AI generated content:")
print(repr(response.choices[0].message.content))
