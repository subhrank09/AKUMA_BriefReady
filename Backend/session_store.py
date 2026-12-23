from datetime import datetime, timezone

from supabase_client import supabase


TABLE = "projects"


def serialize_session(session):
    session = dict(session)

    session["session_id"] = str(session["id"])

    return session


def create_session(raw_request, analysis_result):

    payload = {
        "raw_request": raw_request,
        "classification": analysis_result["classification"],
        "extracted_requirements": analysis_result["extracted_requirements"],
        "gaps": analysis_result["gaps"],
        "clarification_questions": analysis_result["clarification_questions"],
        "initial_document": analysis_result["initial_document"],
        "clarification_answers": {},
        "final_document": None,
        "status": "awaiting_clarification",
        "clarification_round": 0
    }

    response = (
        supabase.table(TABLE)
        .insert(payload)
        .execute()
    )

    if not response.data:
        raise RuntimeError("Failed to create project session.")

    return serialize_session(response.data[0])


def get_session(session_id):

    response = (
        supabase.table(TABLE)
        .select("*")
        .eq("id", session_id)
        .limit(1)
        .execute()
    )

    if not response.data:
        return None

    return serialize_session(response.data[0])


def update_session(session_id, updates):

    updates["updated_at"] = datetime.now(
        timezone.utc
    ).isoformat()

    response = (
        supabase.table(TABLE)
        .update(updates)
        .eq("id", session_id)
        .execute()
    )

    if not response.data:
        return None

    return serialize_session(response.data[0])


def list_projects(limit=50):

    response = (
        supabase.table(TABLE)
        .select("*")
        .order("created_at", desc=True)
        .limit(limit)
        .execute()
    )

    return [
        serialize_session(project)
        for project in response.data
    ]