
import json

from model_client import generate_response
from prompts import GAP_DETECTION_PROMPT
from schemas import MissingInformation


def detect_gaps(raw_request: str, extracted_requirements) -> MissingInformation:

    # Step 1: Convert extracted requirements into JSON
    extracted_data = extracted_requirements.model_dump_json(indent=2)

    # Step 2: Prepare the prompt
    prompt = f"""
    {GAP_DETECTION_PROMPT}

    ORIGINAL CLIENT REQUEST:
    {raw_request}

    EXTRACTED REQUIREMENTS:
    {extracted_data}
    """

    # Step 3: Send prompt to LLM
    response = generate_response(prompt)

    # Step 4: Clean response
    cleaned_response = response.strip()

    if cleaned_response.startswith("```"):
        cleaned_response = cleaned_response.split("\n", 1)[1]
        cleaned_response = cleaned_response.rsplit("```", 1)[0].strip()

    # Step 5: Convert JSON into Python dictionary
    result = json.loads(cleaned_response)

    # Step 6: Validate using Pydantic
    validated_result = MissingInformation.model_validate(result)

    return validated_result
