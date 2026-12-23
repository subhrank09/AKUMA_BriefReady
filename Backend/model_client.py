
from openai import OpenAI
from config import GROQ_API_KEY, MODEL_NAME


client = OpenAI(
    api_key=GROQ_API_KEY,
    base_url="https://api.groq.com/openai/v1"
)


def generate_response(prompt):

    response = client.chat.completions.create(
        model=MODEL_NAME,
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        max_completion_tokens=8192,
        reasoning_effort="low"
    )

    choice = response.choices[0]

    if choice.finish_reason == "length":
        raise RuntimeError(
            "Groq response truncated because token limit was reached."
        )

    content = choice.message.content

    if not content:
        raise RuntimeError("Groq returned an empty response.")

    return content
