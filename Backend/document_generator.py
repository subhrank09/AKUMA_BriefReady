# document_generator.py

import json
import logging

from model_client import generate_response
from prompts import DOCUMENT_GENERATION_PROMPT
from schemas import FinalRequirementDocument


logger = logging.getLogger(__name__)

MAX_GENERATION_ATTEMPTS = 3


def _serialize_requirements(extracted_requirements) -> str:
    if hasattr(extracted_requirements, "model_dump"):
        data = extracted_requirements.model_dump(mode="json")
    elif isinstance(extracted_requirements, dict):
        data = extracted_requirements
    else:
        raise TypeError("Invalid extracted requirements.")

    return json.dumps(
        data,
        indent=2,
        ensure_ascii=False
    )


def _extract_json_object(response: str) -> dict:
    """
    Extract one JSON object from the AI response.
    Supports plain JSON and Markdown-fenced JSON.
    """

    if not response or not response.strip():
        raise ValueError("AI returned an empty response.")

    cleaned = response.strip()

    if cleaned.startswith("```"):
        cleaned = cleaned.split("\n", 1)[-1].strip()

        if cleaned.endswith("```"):
            cleaned = cleaned[:-3].strip()

    start = cleaned.find("{")

    if start == -1:
        raise ValueError("No JSON object found in AI response.")

    decoder = json.JSONDecoder()

    result, _ = decoder.raw_decode(cleaned[start:])

    if not isinstance(result, dict):
        raise ValueError("Final document must be a JSON object.")

    return result


def parse_final_document(response: str) -> FinalRequirementDocument:
    """
    Parse and validate the AI-generated project brief.
    """

    result = _extract_json_object(response)

    return FinalRequirementDocument.model_validate(result)


def generate_document(
    raw_request: str,
    extracted_requirements,
    clarification_answers=None
) -> FinalRequirementDocument:
    """
    Generate the final project brief.

    Single-round clarification policy:
    - Never generate additional questions.
    - Use available information.
    - Record uncertain details as assumptions.
    """

    if not raw_request or not raw_request.strip():
        raise ValueError("Original client request cannot be empty.")

    extracted_data = _serialize_requirements(
        extracted_requirements
    )

    answers_data = json.dumps(
        clarification_answers or {},
        indent=2,
        ensure_ascii=False
    )

    prompt = f"""
{DOCUMENT_GENERATION_PROMPT}

ROLE:
You are an expert freelance project analyst.

TASK:
Generate the final professional project requirements brief
for the freelancer using the original request, extracted
requirements and clarification answers.

ORIGINAL CLIENT REQUEST:
{raw_request}

REFINED PROJECT REQUIREMENTS:
{extracted_data}

FREELANCER CLARIFICATION ANSWERS:
{answers_data}

SINGLE-ROUND CLARIFICATION POLICY:

The clarification stage is complete.

DO NOT:
- Generate additional clarification questions.
- Ask the freelancer for more information.
- Return follow_up_questions.
- Return missing_information.
- Stop document generation because some minor details
  have not been specified.

IF INFORMATION IS MISSING:

1. Use reasonable and conservative industry-standard assumptions.
2. Record those assumptions in the assumptions array.
3. Do not present assumptions as confirmed client decisions.
4. Avoid inventing specific business commitments.
5. Keep non-essential features outside the confirmed MVP scope
   unless they were requested.

DOCUMENT CONTENT:

- Create a meaningful project title.
- Write a clear project overview.
- Include all confirmed functional requirements.
- Include measurable non-functional requirements where possible.
- Include the confirmed technical scope and integrations.
- Include actionable project deliverables.
- Include reasonable assumptions.
- Include project constraints.
- Include testable acceptance criteria.
- Avoid duplicate requirements.
- Preserve the client's original intent.

OUTPUT REQUIREMENTS:

Return exactly one JSON object.

The object MUST contain these fields:

{{
  "project_title": "string",
  "project_overview": "string",
  "category": "one valid RequestCategory value",
  "functional_requirements": ["string"],
  "non_functional_requirements": ["string"],
  "deliverables": ["string"],
  "assumptions": ["string"],
  "constraints": ["string"],
  "acceptance_criteria": ["string"]
}}

VALID CATEGORY VALUES:

- web_development
- mobile_app_development
- ui_ux_design
- graphic_design
- content_writing
- video_animation
- digital_marketing
- data_science_ml
- data_analytics
- software_development
- consulting
- other

IMPORTANT JSON RULES:

- Use double quotes for keys and string values.
- Escape quotes inside string values.
- Do not use trailing commas.
- All list fields must be JSON arrays.
- Do not use null for required fields.
- Do not add Markdown fences.
- Do not add explanatory text outside the JSON.
- Follow the exact FinalRequirementDocument schema.
"""

    last_error = None

    for attempt in range(1, MAX_GENERATION_ATTEMPTS + 1):

        try:
            logger.info(
                "Final brief generation attempt %s/%s",
                attempt,
                MAX_GENERATION_ATTEMPTS
            )

            response = generate_response(prompt)

            document = parse_final_document(response)

            logger.info("Final project brief generated successfully.")

            return document

        except Exception as exc:

            last_error = exc

            logger.warning(
                "Final brief generation attempt %s failed: %s",
                attempt,
                str(exc)
            )

            if attempt < MAX_GENERATION_ATTEMPTS:
                prompt += f"""

RETRY INSTRUCTION:

Your previous response failed validation.

Error:
{str(exc)}

Generate the complete final project brief again.
Return one valid JSON object matching the exact schema.
Do not return questions or explanations.
"""

    raise RuntimeError(
        "Unable to generate a valid final project brief "
        f"after {MAX_GENERATION_ATTEMPTS} attempts. "
        f"Last error: {last_error}"
    ) from last_error