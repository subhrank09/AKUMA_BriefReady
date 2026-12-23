
import json

from model_client import generate_response
from prompts import CLASSIFICATION_PROMPT
from schemas import RequestClassification


def classify_request(raw_request: str) -> RequestClassification:

    # Step 1: Combine our instructions with the client's request
    prompt = f"""
    {CLASSIFICATION_PROMPT}

    CLIENT REQUEST:
    {raw_request}
    """

    # Step 2: Get response from the LLM
    response = generate_response(prompt)

    # Step 3: Clean the response
    cleaned_response = response.strip()

    if cleaned_response.startswith("```"):
        cleaned_response = cleaned_response.split("\n", 1)[1]
        cleaned_response = cleaned_response.rsplit("```", 1)[0].strip()

    # Step 4: Convert JSON string into Python dictionary
    result = json.loads(cleaned_response)

    # Step 5: Validate using Pydantic
    validated_result = RequestClassification.model_validate(result)

    return validated_result
