# question_generator.py

import json
import logging

from model_client import generate_response
from prompts import QUESTION_GENERATION_PROMPT
from schemas import ClarificationQuestionList


logger = logging.getLogger(__name__)

MAX_QUESTIONS = 5


def _serialize_gaps(gap_information):
    if hasattr(gap_information, "model_dump"):
        return json.dumps(
            gap_information.model_dump(mode="json"),
            indent=2,
            ensure_ascii=False
        )

    return json.dumps(
        gap_information,
        indent=2,
        ensure_ascii=False
    )


def _extract_json(response: str) -> dict:
    if not response or not response.strip():
        raise ValueError("AI returned an empty question response.")

    cleaned = response.strip()

    if cleaned.startswith("```"):
        cleaned = cleaned.split("\n", 1)[-1]
        if cleaned.rstrip().endswith("```"):
            cleaned = cleaned.rstrip()[:-3].strip()

    decoder = json.JSONDecoder()
    start = cleaned.find("{")

    if start == -1:
        raise ValueError("No JSON object found in AI response.")

    result, _ = decoder.raw_decode(cleaned[start:])

    if not isinstance(result, dict):
        raise ValueError("Question response must be a JSON object.")

    return result


def generate_questions(
    raw_request: str,
    gap_information
) -> ClarificationQuestionList:
    """
    Generate one consolidated batch of at most five
    high-value clarification questions.

    This function is only used during initial analysis.
    It must not be called during final brief generation.
    """

    if not raw_request or not raw_request.strip():
        raise ValueError("Client request cannot be empty.")

    if hasattr(gap_information, "model_dump"):
        gaps = gap_information.model_dump(mode="json")
    else:
        gaps = gap_information or {}

    missing = gaps.get("missing_details", [])
    ambiguous = gaps.get("ambiguous_requirements", [])
    conflicting = gaps.get("conflicting_requirements", [])

    # No meaningful gaps: do not burden the freelancer
    if not missing and not ambiguous and not conflicting:
        return ClarificationQuestionList(questions=[])

    gaps_data = _serialize_gaps(gap_information)

    prompt = f"""
{QUESTION_GENERATION_PROMPT}

ORIGINAL CLIENT REQUEST:
{raw_request}

DETECTED GAPS:
{gaps_data}

STRICT PRODUCT WORKFLOW:

This is the ONLY clarification round in AKUMA.

Generate one consolidated batch of no more than {MAX_QUESTIONS}
questions.

Prioritize only details that materially affect:
- Core project functionality
- Business rules and workflows
- Technology choices and integrations
- Project scope and deliverables
- Important timeline or budget constraints

Do not ask about minor implementation details that can
reasonably be handled as assumptions.

Do not ask questions whose answers are already present
in the original client request.

Do not generate follow-up questions in later stages.

Mark a question as required only when the answer is
important to producing a useful project brief.

Optional questions may be skipped by the freelancer.

OUTPUT FORMAT:
Return only a JSON object matching this structure:

{{
  "questions": [
    {{
      "question": "Clear question for the freelancer",
      "related_requirement": "Requirement being clarified",
      "reason": "Why this information matters",
      "is_required": true
    }}
  ]
}}

Do not generate more than {MAX_QUESTIONS} questions.
Do not include Markdown or explanatory text.
"""

    response = generate_response(prompt)
    result = _extract_json(response)

    # Limit model output even if it ignores the prompt
    questions = result.get("questions", [])

    if not isinstance(questions, list):
        raise ValueError("AI questions field must be a list.")

    result["questions"] = questions[:MAX_QUESTIONS]

    validated = ClarificationQuestionList.model_validate(result)

    # Remove duplicate question wording
    unique_questions = []
    seen = set()

    for question in validated.questions:
        normalized = question.question.strip().casefold()

        if normalized not in seen:
            seen.add(normalized)
            unique_questions.append(question)

    logger.info(
        "Generated %s initial clarification questions.",
        len(unique_questions)
    )

    return ClarificationQuestionList(
        questions=unique_questions
    )