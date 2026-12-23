
import json

from model_client import generate_response
from prompts import EXTRACTION_PROMPT
from schemas import RequirementExtraction


# =====================================================
# HELPER: CLEAN LLM JSON RESPONSE
# =====================================================

def clean_json_response(response: str) -> str:

    if not response or not response.strip():
        raise ValueError("AI returned an empty response.")

    cleaned = response.strip()

    # Remove Markdown JSON code fences
    if cleaned.startswith("```"):

        lines = cleaned.split("\n", 1)

        if len(lines) > 1:
            cleaned = lines[1]

        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]

    cleaned = cleaned.strip()

    # Handle optional json label
    if cleaned.lower().startswith("json"):
        cleaned = cleaned[4:].strip()

    if not cleaned:
        raise ValueError("AI returned empty JSON content.")

    return cleaned


# =====================================================
# HELPER: PARSE AND VALIDATE REQUIREMENT JSON
# =====================================================

def parse_requirements_response(
    response: str
) -> RequirementExtraction:

    cleaned_response = clean_json_response(response)

    try:

        result = json.loads(cleaned_response)

    except json.JSONDecodeError as e:

        raise ValueError(
            f"Invalid JSON returned by AI: {e}"
        ) from e

    try:

        return RequirementExtraction.model_validate(result)

    except Exception as e:

        raise ValueError(
            f"AI requirement validation failed: {e}"
        ) from e


# =====================================================
# STEP 1: INITIAL REQUIREMENT EXTRACTION
# =====================================================

def extract_requirements(
    raw_request: str
) -> RequirementExtraction:

    if not raw_request or not raw_request.strip():

        raise ValueError(
            "Client project request cannot be empty."
        )

    # Prepare extraction prompt
    prompt = f"""
{EXTRACTION_PROMPT}

CLIENT PROJECT REQUEST:
{raw_request.strip()}

IMPORTANT:

1. Extract requirements only from the provided request.
2. Do not invent missing technical preferences.
3. Keep functional and non-functional requirements separate.
4. Identify the actual expected deliverables.
5. Return ONLY valid JSON.
6. Follow the RequirementExtraction schema exactly.
"""

    # Generate AI response
    response = generate_response(prompt)

    # Validate response
    validated_result = parse_requirements_response(response)

    return validated_result


# =====================================================
# STEP 2: REFINE REQUIREMENTS USING CLARIFICATION ANSWERS
# =====================================================

def refine_requirements(
    raw_request: str,
    extracted_requirements: RequirementExtraction,
    clarification_answers: dict
) -> RequirementExtraction:

    if not raw_request or not raw_request.strip():

        raise ValueError(
            "Original client request cannot be empty."
        )

    if not isinstance(extracted_requirements, RequirementExtraction):

        raise TypeError(
            "extracted_requirements must be a RequirementExtraction object."
        )

    if not clarification_answers:

        raise ValueError(
            "Clarification answers are required for requirement refinement."
        )

    # Serialize existing requirements
    extracted_data = extracted_requirements.model_dump_json(
        indent=2
    )

    # Serialize freelancer answers
    answers_data = json.dumps(
        clarification_answers,
        indent=2,
        ensure_ascii=False
    )

    # Prepare refinement prompt
    prompt = f"""
You are AKUMA, an expert AI software requirements analyst.

Your task is to refine the existing project requirements
using the freelancer's clarification answers.

The freelancer has collected additional information
from the client and submitted it below.

====================================================
ORIGINAL CLIENT REQUEST
====================================================

{raw_request.strip()}


====================================================
CURRENT EXTRACTED REQUIREMENTS
====================================================

{extracted_data}


====================================================
FREELANCER CLARIFICATION ANSWERS
====================================================

{answers_data}


====================================================
REQUIREMENT REFINEMENT INSTRUCTIONS
====================================================

1. Preserve every valid requirement from the original
   extracted requirements.

2. Incorporate all relevant clarification answers.

3. Convert clarification answers into clear,
   actionable project requirements.

4. Resolve missing or ambiguous information wherever
   the clarification answers provide sufficient details.

5. If a clarification answer conflicts with the original
   request, prioritize the client's latest explicit
   clarification.

6. Do not invent features, technologies, integrations,
   business rules or deliverables.

7. Do not treat unconfirmed assumptions as confirmed
   client requirements.

8. Keep unanswered requirements unchanged.

9. Maintain clear separation between:
   - Functional requirements
   - Non-functional requirements
   - Technical preferences
   - Expected deliverables

10. Preserve the original project scope unless the
    clarification explicitly changes it.

11. Ensure the project overview reflects the complete
    clarified project.

12. Avoid duplicate requirements.

====================================================
REQUIRED JSON OUTPUT
====================================================

Return ONLY valid JSON using this exact structure:

{{
    "project_overview": "Complete clarified project overview",

    "functional_requirements": [
        "Specific functional requirement"
    ],

    "non_functional_requirements": [
        "Specific non-functional requirement"
    ],

    "technical_preferences": [
        "Confirmed technology preference"
    ],

    "expected_deliverables": [
        "Expected project deliverable"
    ]
}}

Do not include Markdown code fences.
Do not include explanations outside the JSON.
"""

    # Generate refined requirements
    response = generate_response(prompt)

    # Validate refined AI response
    updated_requirements = parse_requirements_response(
        response
    )

    return updated_requirements
