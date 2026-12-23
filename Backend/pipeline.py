
from classifier import classify_request
from extractor import (
    extract_requirements,
    refine_requirements
)
from gap_detector import detect_gaps
from question_generator import generate_questions
from document_generator import generate_document

from schemas import (
    RequirementExtraction,
    RequestClassification,
    MissingInformation,
    ClarificationQuestionList,
    FinalRequirementDocument
)


# =====================================================
# STEP 1: INITIAL PROJECT ANALYSIS
# =====================================================

def process_project_request(
    raw_request: str
) -> dict:

    # Validate input
    if not raw_request or not raw_request.strip():

        raise ValueError(
            "Client project request cannot be empty."
        )

    raw_request = raw_request.strip()

    # STEP 1: Classify the client request
    classification = classify_request(
        raw_request
    )

    # STEP 2: Extract project requirements
    extracted_requirements = extract_requirements(
        raw_request
    )

    # STEP 3: Detect missing and unclear information
    gaps = detect_gaps(
        raw_request,
        extracted_requirements
    )

    # STEP 4: Generate clarification questions
    questions = generate_questions(
        raw_request,
        gaps
    )

    # STEP 5: Generate initial project document
    initial_document = generate_document(
        raw_request=raw_request,
        extracted_requirements=extracted_requirements
    )

    # STEP 6: Return complete analysis
    return {
        "classification": classification,
        "extracted_requirements": extracted_requirements,
        "gaps": gaps,
        "clarification_questions": questions,
        "initial_document": initial_document
    }


# =====================================================
# STEP 2: PROCESS FREELANCER CLARIFICATION ANSWERS
# =====================================================


def process_clarifications(
    raw_request: str,
    extracted_requirements,
    clarification_answers: dict
):
    """
    Single-round clarification processing.

    Never generates additional clarification questions.
    """

    if not raw_request.strip():
        raise ValueError("Project request cannot be empty.")

    updated_requirements = refine_requirements(
        raw_request,
        extracted_requirements,
        clarification_answers
    )

    final_document = generate_document(
        raw_request,
        updated_requirements,
        clarification_answers
    )

    return {
        "updated_requirements": updated_requirements,
        "final_document": final_document
    }


# =====================================================
# STEP 3: VALIDATE FINAL PROJECT DOCUMENT
# =====================================================

def validate_final_document(
    document
) -> FinalRequirementDocument:

    if isinstance(
        document,
        FinalRequirementDocument
    ):
        return document

    return FinalRequirementDocument.model_validate(
        document
    )


# =====================================================
# STEP 4: SERIALIZE PIPELINE RESULTS
# =====================================================

def serialize_pipeline_result(result: dict) -> dict:

    serialized = {}

    for key, value in result.items():

        if hasattr(value, "model_dump"):

            serialized[key] = value.model_dump(
                mode="json"
            )

        else:

            serialized[key] = value

    return serialized
