
from enum import Enum
from pydantic import BaseModel, Field
from typing import List, Optional


# 1. Request Categories
class RequestCategory(str, Enum):
    WEB_DEVELOPMENT = "web_development"
    MOBILE_APP_DEVELOPMENT = "mobile_app_development"
    UI_UX_DESIGN = "ui_ux_design"
    GRAPHIC_DESIGN = "graphic_design"
    CONTENT_WRITING = "content_writing"
    VIDEO_ANIMATION = "video_animation"
    DIGITAL_MARKETING = "digital_marketing"
    DATA_SCIENCE_ML = "data_science_ml"
    DATA_ANALYTICS = "data_analytics"
    SOFTWARE_DEVELOPMENT = "software_development"
    CONSULTING = "consulting"
    OTHER = "other"


# 2. Request Classification
class RequestClassification(BaseModel):
    category: RequestCategory
    complexity: str
    urgency: str
    confidence: float = Field(ge=0, le=1)
    reasoning: str


# 3. Requirement Extraction
class RequirementExtraction(BaseModel):
    project_overview: str
    functional_requirements: List[str]
    non_functional_requirements: List[str]
    technical_preferences: List[str]
    expected_deliverables: List[str]


# 4. Missing Information
class MissingInformation(BaseModel):
    missing_details: List[str]
    ambiguous_requirements: List[str]
    conflicting_requirements: List[str]
    clarification_required: bool


# 5. Clarification Questions
from uuid import uuid4

class ClarificationQuestion(BaseModel):
    question_id: str = Field(
        default_factory=lambda: str(uuid4())
    )

    question: str

    related_requirement: str

    reason: str

    is_required: bool = True


class ClarificationQuestionList(BaseModel):
    questions: List[ClarificationQuestion]



# 6. Final Requirement Document
class FinalRequirementDocument(BaseModel):
    project_title: str
    project_overview: str
    category: RequestCategory
    functional_requirements: List[str]
    non_functional_requirements: List[str]
    deliverables: List[str]
    assumptions: List[str]
    constraints: List[str]
    acceptance_criteria: List[str]


