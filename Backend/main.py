
# main.py

import logging
import os
from datetime import datetime, timezone
from typing import Dict
from uuid import UUID

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field, field_validator

from schemas import (
    RequirementExtraction,
    FinalRequirementDocument
)

from pipeline import (
    process_project_request,
    process_clarifications
)

from session_store import (
    create_session,
    get_session,
    update_session,
    list_projects
)


# =====================================================
# APPLICATION INITIALIZATION
# =====================================================

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AKUMA AI Requirements Analyzer",
    description=(
        "AI-powered project requirement analysis, "
        "single-round clarification and project brief generation."
    ),
    version="4.0.0"
)


# =====================================================
# CORS CONFIGURATION
# =====================================================

# Set FRONTEND_URL on Render to your deployed Vercel URL, for example:
# https://akuma-briefready.vercel.app
# FRONTEND_URLS can contain multiple comma-separated frontend URLs.
frontend_origins = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
}

for env_name in ("FRONTEND_URL", "FRONTEND_URLS"):
    configured_urls = os.getenv(env_name, "")
    frontend_origins.update(
        url.strip().rstrip("/")
        for url in configured_urls.split(",")
        if url.strip()
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=sorted(frontend_origins),
    # Allows Vercel preview deployments as well as the production domain.
    allow_origin_regex=r"https://[a-zA-Z0-9-]+([.][a-zA-Z0-9-]+)*[.]vercel[.]app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =====================================================
# PROJECT STATUS CONSTANTS
# =====================================================

AWAITING_CLARIFICATION = "awaiting_clarification"
CLARIFICATION_IN_PROGRESS = "clarification_in_progress"
READY_FOR_REVIEW = "ready_for_review"
FINALIZED = "finalized"


# =====================================================
# REQUEST SCHEMAS
# =====================================================

class AnalyzeRequest(BaseModel):

    raw_request: str = Field(
        min_length=1,
        max_length=20000
    )

    @field_validator("raw_request")
    @classmethod
    def validate_raw_request(cls, value):

        value = value.strip()

        if not value:
            raise ValueError(
                "Project description cannot be empty."
            )

        return value


class ClarificationRequest(BaseModel):

    clarification_answers: Dict[str, str] = Field(
        min_length=1
    )

    @field_validator("clarification_answers")
    @classmethod
    def validate_answers(cls, answers):

        cleaned_answers = {}

        for question_id, answer in answers.items():

            question_id = question_id.strip()
            answer = answer.strip()

            if not question_id:
                raise ValueError(
                    "Question ID cannot be empty."
                )

            if not answer:
                raise ValueError(
                    f"Answer cannot be empty for {question_id}."
                )

            cleaned_answers[question_id] = answer

        return cleaned_answers


class DocumentUpdateRequest(BaseModel):

    final_document: FinalRequirementDocument


# =====================================================
# HELPER FUNCTIONS
# =====================================================

def serialize_data(data):

    if hasattr(data, "model_dump"):
        return data.model_dump(mode="json")

    if isinstance(data, dict):
        return {
            key: serialize_data(value)
            for key, value in data.items()
        }

    if isinstance(data, list):
        return [
            serialize_data(item)
            for item in data
        ]

    return data


def get_valid_session_id(session_id: str):

    try:
        UUID(session_id)

    except (ValueError, TypeError):

        raise HTTPException(
            status_code=400,
            detail="Invalid project session ID."
        )

    session = get_session(session_id)

    if session is None:
        raise HTTPException(
            status_code=404,
            detail="Project session not found."
        )

    return session


def get_question_map(session):

    questions_data = session.get(
        "clarification_questions", {}
    ) or {}

    questions = questions_data.get("questions", [])

    question_map = {}

    for question in questions:

        question_id = question.get("question_id")

        if not question_id:
            raise HTTPException(
                status_code=500,
                detail=(
                    "A clarification question is missing "
                    "its question_id."
                )
            )

        question_map[question_id] = question

    return question_map


def get_pending_required_questions(question_map, answers):

    return [
        question
        for question in question_map.values()
        if question.get("is_required", True)
        and question["question_id"] not in answers
    ]


# =====================================================
# PDF GENERATION HELPER
# =====================================================


def build_project_brief_pdf(document):
    """Build a compact, one-page, client-ready AKUMA project brief."""
    from io import BytesIO
    import re
    import unicodedata
    from xml.sax.saxutils import escape

    from reportlab.lib import colors
    from reportlab.lib.enums import TA_LEFT
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.units import mm
    from reportlab.platypus import (
        SimpleDocTemplate,
        Paragraph,
        Spacer,
        Table,
        TableStyle,
        KeepInFrame,
    )

    buffer = BytesIO()

    # Accept either a Pydantic model or a normal dictionary.
    if hasattr(document, "model_dump"):
        document = document.model_dump(mode="json")
    elif hasattr(document, "dict"):
        document = document.dict()

    if not isinstance(document, dict):
        raise ValueError("The final project document must be a dictionary or Pydantic model.")

    def get_value(key, default=""):
        value = document.get(key, default)
        return default if value is None else value

    def clean(value):
        """Normalize unsupported Unicode glyphs before passing text to Helvetica."""
        value = str(value or "")
        value = unicodedata.normalize("NFKC", value)

        replacements = {
            "\u2010": "-", "\u2011": "-", "\u2012": "-",
            "\u2013": "-", "\u2014": "-", "\u2212": "-",
            "\u2022": "-", "\u00a0": " ", "\u200b": "",
            "\ufeff": "", "\u2018": "'", "\u2019": "'",
            "\u201c": '"', "\u201d": '"', "\u2026": "...",
            "\u00ae": "(R)", "\u00a9": "(C)", "\u2122": "(TM)",
        }
        value = value.translate(str.maketrans(replacements))

        # Convert remaining non-ASCII characters to a safe ASCII equivalent.
        value = value.encode("ascii", errors="replace").decode("ascii")
        value = re.sub(r"\s+", " ", value).strip()
        return escape(value)

    def get_items(key, limit):
        items = get_value(key, [])
        if not isinstance(items, list):
            return []

        cleaned = []
        for item in items:
            if isinstance(item, dict):
                item = (
                    item.get("description")
                    or item.get("name")
                    or item.get("title")
                    or ""
                )
            item = clean(item)
            if item:
                cleaned.append(item)
        return cleaned[:limit]

    # Brand palette.
    page_width, page_height = A4
    navy = colors.HexColor("#172554")
    blue = colors.HexColor("#4F46E5")
    dark = colors.HexColor("#20283A")
    muted = colors.HexColor("#64748B")
    light = colors.HexColor("#F5F7FC")
    border = colors.HexColor("#E2E8F0")
    white = colors.white

    title_style = ParagraphStyle(
        "AkumaTitle",
        fontName="Helvetica-Bold",
        fontSize=20,
        leading=24,
        textColor=navy,
        alignment=TA_LEFT,
        spaceAfter=3,
    )
    subtitle_style = ParagraphStyle(
        "AkumaSubtitle",
        fontName="Helvetica",
        fontSize=8,
        leading=10,
        textColor=muted,
    )
    section_style = ParagraphStyle(
        "AkumaSection",
        fontName="Helvetica-Bold",
        fontSize=8.5,
        leading=11,
        textColor=blue,
        spaceAfter=5,
    )
    body_style = ParagraphStyle(
        "AkumaBody",
        fontName="Helvetica",
        fontSize=8,
        leading=10.5,
        textColor=dark,
        spaceAfter=3,
        splitLongWords=1,
    )
    overview_style = ParagraphStyle(
        "AkumaOverview",
        fontName="Helvetica",
        fontSize=8.2,
        leading=11.2,
        textColor=dark,
        splitLongWords=1,
    )
    brand_style = ParagraphStyle(
        "AkumaBrand",
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=11,
        textColor=blue,
    )

    def section_content(title, items, limit):
        content = [Paragraph(clean(title).upper(), section_style)]
        if items:
            for item in items[:limit]:
                content.append(Paragraph("- " + item, body_style))
        else:
            content.append(Paragraph("Not specified", body_style))
        return content

    # Keep the overview concise in the exported client document.
    overview = clean(get_value("project_overview", "Project overview not provided."))
    if len(overview) > 390:
        overview = overview[:387].rsplit(" ", 1)[0] + "..."

    left_content = []
    left_content.extend(
        section_content(
            "Functional Requirements",
            get_items("functional_requirements", 4),
            4,
        )
    )
    left_content.append(Spacer(1, 6))
    left_content.extend(
        section_content(
            "Non-Functional Requirements",
            get_items("non_functional_requirements", 3),
            3,
        )
    )
    left_content.append(Spacer(1, 6))
    left_content.extend(
        section_content("Key Deliverables", get_items("deliverables", 3), 3)
    )

    right_content = []
    right_content.extend(
        section_content("Assumptions", get_items("assumptions", 2), 2)
    )
    right_content.append(Spacer(1, 6))
    right_content.extend(
        section_content("Constraints", get_items("constraints", 2), 2)
    )
    right_content.append(Spacer(1, 6))
    right_content.extend(
        section_content(
            "Acceptance Criteria",
            get_items("acceptance_criteria", 3),
            3,
        )
    )

    pdf = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=17 * mm,
        leftMargin=17 * mm,
        topMargin=15 * mm,
        bottomMargin=17 * mm,
        title=str(get_value("project_title", "AKUMA Project Brief")),
        author="AKUMA",
    )

    story = [
        Paragraph("AKUMA", brand_style),
        Spacer(1, 5),
        Paragraph(clean(get_value("project_title", "Project Brief")), title_style),
        Paragraph("PROJECT REQUIREMENTS BRIEF  |  CLIENT EDITION", subtitle_style),
        Spacer(1, 12),
    ]

    overview_card = Table(
        [[
            Paragraph("<b>PROJECT OVERVIEW</b>", section_style),
            Paragraph(overview, overview_style),
        ]],
        colWidths=[34 * mm, 138 * mm],
    )
    overview_card.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), light),
        ("BOX", (0, 0), (-1, -1), 0.7, border),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 9),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
    ]))
    story.extend([overview_card, Spacer(1, 11)])

    def make_column(content):
        column = Table([[content]], colWidths=[82 * mm])
        column.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), light),
            ("BOX", (0, 0), (-1, -1), 0.7, border),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 10),
            ("RIGHTPADDING", (0, 0), (-1, -1), 10),
            ("TOPPADDING", (0, 0), (-1, -1), 10),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
        ]))
        return column

    columns = Table(
        [[make_column(left_content), make_column(right_content)]],
        colWidths=[86 * mm, 86 * mm],
    )
    columns.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
    ]))
    story.append(columns)

    def draw_footer(canvas, doc):
        canvas.saveState()
        canvas.setStrokeColor(border)
        canvas.setLineWidth(0.6)
        canvas.line(17 * mm, 12 * mm, page_width - 17 * mm, 12 * mm)
        canvas.setFont("Helvetica", 7)
        canvas.setFillColor(muted)
        canvas.drawString(
            17 * mm,
            7.5 * mm,
            "Generated with AKUMA | AI-powered project briefs",
        )
        canvas.drawRightString(
            page_width - 17 * mm,
            7.5 * mm,
            "CONFIDENTIAL",
        )
        canvas.restoreState()

    # Keep the layout on one page; shrink only if the content genuinely needs it.
    story = [
        KeepInFrame(
            page_width - 34 * mm,
            page_height - 34 * mm,
            story,
            mode="shrink",
            hAlign="LEFT",
            vAlign="TOP",
        )
    ]

    pdf.build(story, onFirstPage=draw_footer, onLaterPages=draw_footer)
    buffer.seek(0)
    return buffer


def build_questionnaire_pdf(project_title, questions, raw_request=""):
    """Create a client-friendly PDF containing all clarification questions."""
    from io import BytesIO
    import re
    import unicodedata
    from xml.sax.saxutils import escape

    from reportlab.lib import colors
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.units import mm
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

    buffer = BytesIO()
    navy = colors.HexColor("#172554")
    blue = colors.HexColor("#4F46E5")
    dark = colors.HexColor("#20283A")
    muted = colors.HexColor("#64748B")
    light = colors.HexColor("#F5F7FC")
    border = colors.HexColor("#E2E8F0")

    def safe(value):
        value = unicodedata.normalize("NFKC", str(value or ""))
        value = value.translate(str.maketrans({
            "\u2010": "-", "\u2011": "-", "\u2013": "-", "\u2014": "-",
            "\u2018": "'", "\u2019": "'", "\u201c": '"', "\u201d": '"',
            "\u00a0": " ", "\u2022": "-", "\u2026": "...",
        }))
        value = value.encode("ascii", errors="replace").decode("ascii")
        return escape(re.sub(r"\s+", " ", value).strip())

    title_style = ParagraphStyle(
        "QuestionnaireTitle", fontName="Helvetica-Bold", fontSize=19,
        leading=23, textColor=navy, spaceAfter=4,
    )
    sub_style = ParagraphStyle(
        "QuestionnaireSub", fontName="Helvetica", fontSize=8.5,
        leading=12, textColor=muted,
    )
    question_style = ParagraphStyle(
        "QuestionText", fontName="Helvetica-Bold", fontSize=10,
        leading=14, textColor=dark,
    )
    detail_style = ParagraphStyle(
        "QuestionDetail", fontName="Helvetica", fontSize=8,
        leading=11, textColor=muted,
    )
    label_style = ParagraphStyle(
        "QuestionLabel", fontName="Helvetica-Bold", fontSize=7.5,
        leading=10, textColor=blue,
    )

    doc = SimpleDocTemplate(
        buffer, pagesize=A4, rightMargin=18 * mm, leftMargin=18 * mm,
        topMargin=17 * mm, bottomMargin=17 * mm,
        title=f"Client Questionnaire - {project_title}", author="AKUMA",
    )

    story = [
        Paragraph("AKUMA", ParagraphStyle(
            "QuestionnaireBrand", fontName="Helvetica-Bold", fontSize=9,
            leading=12, textColor=blue,
        )),
        Spacer(1, 7),
        Paragraph(safe(project_title or "Project Questionnaire"), title_style),
        Paragraph("CLIENT CLARIFICATION QUESTIONNAIRE", sub_style),
        Spacer(1, 13),
        Paragraph(
            "Please review the questions below and provide your answers. "
            "Your responses will help confirm the project scope and expected deliverables.",
            detail_style,
        ),
        Spacer(1, 14),
    ]

    if raw_request:
        request_text = safe(raw_request)
        if len(request_text) > 650:
            request_text = request_text[:647].rsplit(" ", 1)[0] + "..."
        request_card = Table(
            [[Paragraph("<b>PROJECT REQUEST</b><br/><br/>" + request_text, detail_style)]],
            colWidths=[174 * mm],
        )
        request_card.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), light),
            ("BOX", (0, 0), (-1, -1), 0.6, border),
            ("LEFTPADDING", (0, 0), (-1, -1), 11),
            ("RIGHTPADDING", (0, 0), (-1, -1), 11),
            ("TOPPADDING", (0, 0), (-1, -1), 9),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
        ]))
        story.extend([request_card, Spacer(1, 15)])

    for index, question in enumerate(questions, start=1):
        question_text = safe(question.get("question") or question.get("text") or "Question")
        reason = safe(question.get("reason", ""))
        required = question.get("is_required", True)
        status = "REQUIRED" if required else "OPTIONAL"
        content = [
            Paragraph(f"QUESTION {index:02d}  |  {status}", label_style),
            Spacer(1, 4),
            Paragraph(question_text, question_style),
        ]
        if reason:
            content.extend([Spacer(1, 4), Paragraph(reason, detail_style)])
        content.extend([Spacer(1, 9), Paragraph("Client response:", detail_style), Spacer(1, 22)])
        card = Table([[content]], colWidths=[174 * mm])
        card.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), light),
            ("BOX", (0, 0), (-1, -1), 0.6, border),
            ("LEFTPADDING", (0, 0), (-1, -1), 12),
            ("RIGHTPADDING", (0, 0), (-1, -1), 12),
            ("TOPPADDING", (0, 0), (-1, -1), 10),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ]))
        story.extend([card, Spacer(1, 9)])

    story.extend([
        Spacer(1, 8),
        Paragraph("Thank you for helping us understand your project.", detail_style),
    ])

    def footer(canvas, document):
        canvas.saveState()
        canvas.setStrokeColor(border)
        canvas.line(18 * mm, 12 * mm, A4[0] - 18 * mm, 12 * mm)
        canvas.setFont("Helvetica", 7)
        canvas.setFillColor(muted)
        canvas.drawString(18 * mm, 7 * mm, "Generated with AKUMA | Client questionnaire")
        canvas.drawRightString(A4[0] - 18 * mm, 7 * mm, f"Page {document.page}")
        canvas.restoreState()

    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    buffer.seek(0)
    return buffer


# =====================================================
# ROOT AND HEALTH CHECK
# =====================================================

@app.get("/")
def root():

    return {
        "success": True,
        "message": "AKUMA AI Requirements Analyzer API",
        "status": "running",
        "version": "4.0.0"
    }


@app.get("/health")
def health_check():

    return {
        "success": True,
        "status": "healthy",
        "service": "AKUMA AI Backend",
        "database": "Supabase configured"
    }


# =====================================================
# INITIAL PROJECT ANALYSIS
# =====================================================

@app.post("/api/analyze")
def analyze_project(request: AnalyzeRequest):

    try:

        result = process_project_request(
            request.raw_request
        )

        serialized_result = serialize_data(result)

        session = create_session(
            raw_request=request.raw_request,
            analysis_result=serialized_result
        )

        return {
            "success": True,
            "message": "Project analyzed successfully.",
            "session_id": session["session_id"],
            "status": session["status"],
            "data": serialized_result
        }

    except HTTPException:
        raise

    except Exception as exc:

        logger.exception("Project analysis failed: %s", exc)

        raise HTTPException(
            status_code=500,
            detail="Project analysis failed. Please try again."
        )


@app.post("/api/projects/{session_id}/use-initial-brief")
def use_initial_brief(session_id: str):
    """Promote the already-generated initial document to the review stage."""
    session = get_valid_session_id(session_id)

    if session.get("status") == FINALIZED:
        raise HTTPException(status_code=409, detail="Project is already finalized.")

    initial_document = session.get("initial_document")
    if not initial_document:
        raise HTTPException(status_code=409, detail="Initial brief is not available.")

    updated_session = update_session(
        session_id,
        {
            "final_document": initial_document,
            "status": READY_FOR_REVIEW,
        },
    )
    if updated_session is None:
        raise HTTPException(status_code=500, detail="Unable to prepare initial brief.")

    return {
        "success": True,
        "message": "Initial brief is ready for review.",
        "session_id": session_id,
        "status": READY_FOR_REVIEW,
        "data": initial_document,
    }


# =====================================================
# LIST SAVED PROJECTS
# =====================================================

@app.get("/api/projects")
def get_all_projects():

    try:

        projects = list_projects()

        return {
            "success": True,
            "count": len(projects),
            "data": projects
        }

    except Exception as exc:

        logger.exception("Project listing failed: %s", exc)

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve saved projects."
        )


# =====================================================
# RETRIEVE PROJECT SESSION
# =====================================================

@app.get("/api/projects/{session_id}")
def get_project(session_id: str):

    session = get_valid_session_id(session_id)

    return {
        "success": True,
        "message": "Project retrieved successfully.",
        "data": session
    }


# =====================================================
# RETRIEVE INITIAL CLARIFICATION QUESTIONS
# =====================================================

@app.get("/api/projects/{session_id}/questions")
def get_clarification_questions(session_id: str):

    session = get_valid_session_id(session_id)

    question_map = get_question_map(session)

    questions = list(question_map.values())

    answers = session.get(
        "clarification_answers", {}
    ) or {}

    pending_questions = get_pending_required_questions(
        question_map,
        answers
    )

    return {
        "success": True,
        "session_id": session_id,
        "status": session["status"],
        "data": {
            "questions": questions,
            "answers": answers,
            "pending_questions": pending_questions,
            "maximum_clarification_rounds": 1
        }
    }


@app.get("/api/projects/{session_id}/questions/download")
def download_client_questionnaire(session_id: str):
    session = get_valid_session_id(session_id)
    questions_data = session.get("clarification_questions", {}) or {}
    questions = questions_data.get("questions", [])

    if not questions:
        raise HTTPException(status_code=404, detail="No questionnaire is available for this project.")

    initial_document = session.get("initial_document") or {}
    project_title = initial_document.get("project_title", "Project Questionnaire")

    try:
        pdf_buffer = build_questionnaire_pdf(
            project_title=project_title,
            questions=questions,
            raw_request=session.get("raw_request", ""),
        )
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={
                "Content-Disposition": 'attachment; filename="AKUMA_Client_Questionnaire.pdf"'
            },
        )
    except Exception as exc:
        logger.exception("Questionnaire PDF generation failed: %s", exc)
        raise HTTPException(status_code=500, detail="Unable to generate questionnaire PDF.")


# =====================================================
# SUBMIT ONE CONSOLIDATED CLARIFICATION BATCH
# =====================================================

@app.post("/api/clarifications/{session_id}")
def submit_clarifications(
    session_id: str,
    request: ClarificationRequest
):

    try:

        session = get_valid_session_id(session_id)

        if session["status"] in [
            READY_FOR_REVIEW,
            FINALIZED
        ]:

            raise HTTPException(
                status_code=409,
                detail="Clarification is already completed."
            )

        existing_answers = session.get(
            "clarification_answers", {}
        ) or {}

        # One submission only. Submit all required answers together.
        if existing_answers:

            raise HTTPException(
                status_code=409,
                detail=(
                    "Clarification answers have already been submitted. "
                    "Generate the brief using the saved answers."
                )
            )

        question_map = get_question_map(session)

        submitted_answers = request.clarification_answers

        invalid_ids = (
            set(submitted_answers.keys())
            - set(question_map.keys())
        )

        if invalid_ids:

            raise HTTPException(
                status_code=422,
                detail={
                    "message": "Invalid clarification question IDs.",
                    "invalid_question_ids": list(invalid_ids)
                }
            )

        pending_questions = get_pending_required_questions(
            question_map,
            submitted_answers
        )

        # Require all mandatory answers in the same submission
        if pending_questions:

            raise HTTPException(
                status_code=422,
                detail={
                    "message": (
                        "Please answer all required questions "
                        "in one submission. Optional questions "
                        "may be skipped."
                    ),
                    "pending_questions": [
                        {
                            "question_id": q["question_id"],
                            "question": q["question"]
                        }
                        for q in pending_questions
                    ]
                }
            )

        updated_session = update_session(
            session_id,
            {
                "clarification_answers": submitted_answers,
                "status": CLARIFICATION_IN_PROGRESS,
                "clarification_round": 1
            }
        )

        if updated_session is None:

            raise HTTPException(
                status_code=500,
                detail="Failed to save clarification answers."
            )

        return {
            "success": True,
            "message": "Clarification answers saved successfully.",
            "session_id": session_id,
            "status": CLARIFICATION_IN_PROGRESS,
            "data": {
                "saved_answers": submitted_answers,
                "answered_questions": len(submitted_answers),
                "next_action": "generate_brief"
            }
        }

    except HTTPException:
        raise

    except Exception as exc:

        logger.exception("Clarification submission failed: %s", exc)

        raise HTTPException(
            status_code=500,
            detail="Failed to save clarification answers."
        )


# =====================================================
# GENERATE FINAL PROJECT BRIEF
# =====================================================

@app.post("/api/projects/{session_id}/generate-brief")
def generate_final_brief(session_id: str):

    try:

        session = get_valid_session_id(session_id)

        if session["status"] == FINALIZED:

            raise HTTPException(
                status_code=409,
                detail="Project has already been finalized."
            )

        if session.get("final_document") is not None:

            raise HTTPException(
                status_code=409,
                detail=(
                    "Final document already exists. "
                    "Retrieve or edit the existing document."
                )
            )

        question_map = get_question_map(session)

        answers = session.get(
            "clarification_answers", {}
        ) or {}

        pending_questions = get_pending_required_questions(
            question_map,
            answers
        )

        if pending_questions:

            raise HTTPException(
                status_code=409,
                detail={
                    "message": "Required questions are unanswered.",
                    "pending_questions": [
                        {
                            "question_id": q["question_id"],
                            "question": q["question"]
                        }
                        for q in pending_questions
                    ]
                }
            )

        # Convert question IDs to readable question-answer pairs
        answer_context = {}

        for question_id, answer in answers.items():

            question = question_map.get(question_id)

            if question:
                answer_context[question["question"]] = answer

        # Restore original Pydantic extraction
        existing_requirements = RequirementExtraction.model_validate(
            session["extracted_requirements"]
        )

        # Single-round processing:
        # Refine requirements and generate final document.
        result = process_clarifications(
            raw_request=session["raw_request"],
            extracted_requirements=existing_requirements,
            clarification_answers=answer_context
        )

        updated_requirements = serialize_data(
            result["updated_requirements"]
        )

        final_document = serialize_data(
            result["final_document"]
        )

        # Save final document immediately.
        updated_session = update_session(
            session_id,
            {
                "extracted_requirements": updated_requirements,
                "final_document": final_document,
                "status": READY_FOR_REVIEW
            }
        )

        if updated_session is None:

            raise HTTPException(
                status_code=500,
                detail="Unable to save final project brief."
            )

        return {
            "success": True,
            "message": "Final project brief generated successfully.",
            "session_id": session_id,
            "status": READY_FOR_REVIEW,
            "data": {
                "updated_requirements": updated_requirements,
                "final_document": final_document
            }
        }

    except HTTPException:
        raise

    except Exception as exc:

        logger.exception(
            "Final brief generation failed: %s",
            exc
        )

        raise HTTPException(
            status_code=500,
            detail="Final brief generation failed."
        )


# =====================================================
# RETRIEVE FINAL DOCUMENT
# =====================================================

@app.get("/api/projects/{session_id}/document")
def get_final_document(session_id: str):

    session = get_valid_session_id(session_id)

    final_document = session.get("final_document")

    if final_document is None:

        raise HTTPException(
            status_code=409,
            detail="Final document has not been generated yet."
        )

    return {
        "success": True,
        "message": "Final document retrieved successfully.",
        "session_id": session_id,
        "status": session["status"],
        "data": final_document
    }


# =====================================================
# UPDATE / EDIT FINAL DOCUMENT
# =====================================================

@app.put("/api/projects/{session_id}/document")
def update_final_document(
    session_id: str,
    request: DocumentUpdateRequest
):

    session = get_valid_session_id(session_id)

    if session["status"] == FINALIZED:

        raise HTTPException(
            status_code=409,
            detail="Finalized documents cannot be edited."
        )

    if session.get("final_document") is None:

        raise HTTPException(
            status_code=409,
            detail="Generate the final document before editing."
        )

    edited_document = request.final_document.model_dump(
        mode="json"
    )

    updated_session = update_session(
        session_id,
        {
            "final_document": edited_document,
            "status": READY_FOR_REVIEW
        }
    )

    if updated_session is None:

        raise HTTPException(
            status_code=500,
            detail="Unable to save edited project brief."
        )

    return {
        "success": True,
        "message": "Project brief updated successfully.",
        "session_id": session_id,
        "status": READY_FOR_REVIEW,
        "data": edited_document
    }


# =====================================================
# FINALIZE PROJECT BRIEF
# =====================================================

@app.post("/api/projects/{session_id}/finalize")
def finalize_project(session_id: str):

    session = get_valid_session_id(session_id)

    if session["status"] == FINALIZED:

        raise HTTPException(
            status_code=409,
            detail="Project is already finalized."
        )

    if session["status"] != READY_FOR_REVIEW:

        raise HTTPException(
            status_code=409,
            detail=(
                "Project must be ready for review "
                "before finalization."
            )
        )

    if session.get("final_document") is None:

        raise HTTPException(
            status_code=409,
            detail="No final document is available."
        )

    finalized_at = datetime.now(
        timezone.utc
    ).isoformat()

    updated_session = update_session(
        session_id,
        {
            "status": FINALIZED,
            "finalized_at": finalized_at
        }
    )

    if updated_session is None:

        raise HTTPException(
            status_code=500,
            detail="Unable to finalize project."
        )

    return {
        "success": True,
        "message": "Project brief finalized successfully.",
        "session_id": session_id,
        "status": FINALIZED,
        "finalized_at": finalized_at
    }


# =====================================================
# DOWNLOAD FINAL PROJECT BRIEF AS PDF
# =====================================================

@app.get("/api/projects/{session_id}/download")
def download_project_brief(session_id: str):
    session = get_valid_session_id(session_id)

    if session["status"] not in [READY_FOR_REVIEW, FINALIZED]:
        raise HTTPException(
            status_code=409,
            detail="Generate the final project brief before downloading.",
        )

    document = session.get("final_document")
    if not document:
        raise HTTPException(
            status_code=404,
            detail="Final project document not found.",
        )

    try:
        pdf_buffer = build_project_brief_pdf(document=document)
        filename = "AKUMA_Project_Brief.pdf"

        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="{filename}"'
            },
        )

    except HTTPException:
        raise

    except Exception as exc:
        logger.exception("PDF generation failed: %s", exc)
        raise HTTPException(
            status_code=500,
            detail="Unable to generate project brief PDF.",
        )


# =====================================================
# SERVER ENTRY POINT
# =====================================================

if __name__ == "__main__":

    import uvicorn

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", "8000")),
        reload=False,
    )