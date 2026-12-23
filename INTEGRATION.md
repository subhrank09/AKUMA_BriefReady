# BriefReady frontend integration

## Files to replace
Replace the matching files in your existing React project:
- `src/context/BriefContext.jsx`
- `src/pages/NewAnalysis.jsx`
- `src/pages/AnalysisDashboard.jsx`
- `src/pages/ReviewBrief.jsx`
- `src/pages/FinalBrief.jsx`
- `src/pages/Home.jsx` (small copy-only update to remove screenshot messaging)

Keep your teammate's existing CSS files unchanged. The CSS files included here are copies for reference only.

## Environment
Create/update `.env` in the Vite frontend root:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```
Restart Vite after changing `.env`.

## Workflow now wired
1. New Analysis sends `POST /api/analyze` with `{ "raw_request": "..." }`.
2. Analysis Dashboard displays the backend clarification questions and gathers answers in one batch.
3. It sends `POST /api/clarifications/{session_id}` (only if at least one answer was provided), then `POST /api/projects/{session_id}/generate-brief`.
4. Review & Edit edits the returned `FinalRequirementDocument` and saves with `PUT /api/projects/{session_id}/document` using `{ "final_document": ... }`.
5. Final Brief calls `POST /api/projects/{session_id}/finalize`.
6. Only after confirmation, the PDF button calls `GET /api/projects/{session_id}/download`.

## Backend expectations
The frontend expects `/api/analyze` to return `session_id`, `classification`, `extracted_requirements`, `gaps`, `clarification_questions`, and optionally `initial_document`.
Clarification questions should be objects with `question_id`, `question`, and optional `is_required`, `reason`, `related_requirement`.
The generated brief should follow the `FinalRequirementDocument` schema: `project_title`, `project_overview`, `category`, `functional_requirements`, `non_functional_requirements`, `deliverables`, `assumptions`, `constraints`, `acceptance_criteria`.

## Important
This implementation removes screenshot upload/analysis from New Analysis and uses JSON requests. It does not use the old `mockApi.js` or `sampleData.js` for live workflow. Keep those files if you still want demo fixtures, but they are no longer part of the active flow.
