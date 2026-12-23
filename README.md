# AKUMA --- BriefReady

**Turn unstructured client requests into clear, review-ready project
briefs.**

AKUMA (BriefReady) is an AI-powered requirements analysis tool designed
to help freelancers and project teams turn an initial client request
into a structured project brief. It analyzes the request, identifies
missing information, generates clarification questions, and produces an
editable brief that can be reviewed and finalized.

```{=html}
<p align="center">
```
`<a href="https://akuma-brief-ready.vercel.app/">`{=html}`<strong>`{=html}Live
Application`</strong>`{=html}`</a>`{=html} ·
`<a href="https://briefready-api-v0og.onrender.com/docs">`{=html}`<strong>`{=html}API
Documentation`</strong>`{=html}`</a>`{=html}
```{=html}
</p>
```

------------------------------------------------------------------------

## Live Demo

  -----------------------------------------------------------------------------------
  Component                           URL
  ----------------------------------- -----------------------------------------------
  Frontend                            https://akuma-brief-ready.vercel.app/

  Backend API                         https://briefready-api-v0og.onrender.com/

  Swagger / OpenAPI docs              https://briefready-api-v0og.onrender.com/docs
  -----------------------------------------------------------------------------------

> The backend is hosted on Render and the frontend is deployed on
> Vercel. On free hosting tiers, the first backend request after an idle
> period may take longer while the service wakes up.

## The Problem

Client requests often arrive as informal messages with incomplete scope,
unclear expectations, and missing technical details. Freelancers then
spend time interpreting requirements, following up with clients, and
documenting what was agreed.

## The Solution

AKUMA provides a guided workflow to structure that information:

1.  **Submit a client request** --- Paste the client's project
    description.
2.  **Analyze requirements** --- AI extracts the project context and
    identifies information gaps.
3.  **Clarify or skip** --- Answer the generated clarification
    questionnaire, or proceed directly with the initial brief when
    sufficient information is already available.
4.  **Review and edit** --- Inspect and update the generated project
    brief.
5.  **Confirm and export** --- Finalize the brief and download it as a
    PDF.

## Key Features

-   **AI-powered request analysis** to interpret unstructured project
    descriptions.
-   **Requirement extraction** to organize the client's needs.
-   **Gap detection** to identify missing or ambiguous project
    information.
-   **Clarification questionnaire** with required and optional
    questions.
-   **Questionnaire export** so the questions can be downloaded as a
    client-facing PDF.
-   **Questionnaire sharing and copying** using the browser's available
    sharing or clipboard capabilities.
-   **Skip-questionnaire workflow** for requests that already contain
    enough detail to create an initial brief.
-   **Editable project brief** before final confirmation.
-   **PDF project brief export** after the brief is prepared and
    confirmed.
-   **Persistent project sessions** using Supabase.

## Project Brief Structure

The generated brief organizes project information into:

-   Project title
-   Project overview
-   Project category
-   Functional requirements
-   Non-functional requirements
-   Deliverables
-   Assumptions
-   Constraints
-   Acceptance criteria

## Technology Stack

### Frontend

-   React 19
-   Vite
-   Tailwind CSS
-   React Router
-   Lucide React

### Backend

-   Python
-   FastAPI
-   Pydantic
-   Uvicorn
-   ReportLab

### AI and Data

-   Groq API with an OpenAI-compatible client
-   Supabase

### Deployment

-   Vercel --- frontend
-   Render --- backend

## Architecture

``` text
                    ┌─────────────────────────┐
                    │       User / Client     │
                    └────────────┬────────────┘
                                 │
                                 ▼
                    ┌─────────────────────────┐
                    │ React + Vite Frontend  │
                    │       (Vercel)         │
                    └────────────┬────────────┘
                                 │ HTTP / JSON
                                 ▼
                    ┌─────────────────────────┐
                    │      FastAPI API        │
                    │       (Render)         │
                    └───────┬─────────┬───────┘
                            │         │
                            ▼         ▼
                  ┌──────────────┐  ┌────────────────┐
                  │ Groq-powered │  │    Supabase    │
                  │ AI pipeline  │  │ Project data   │
                  └──────────────┘  └────────────────┘
                            │
                            ▼
                  ┌────────────────────┐
                  │ Structured project │
                  │ brief + PDF export │
                  └────────────────────┘
```

## Local Development

### Prerequisites

-   Node.js and npm
-   Python 3.11+
-   A Supabase project
-   A Groq API key

### 1. Clone the repository

``` bash
git clone https://github.com/subhrank09/AKUMA_BriefReady.git
cd AKUMA_BriefReady
```

### 2. Configure the backend

``` bash
cd Backend
python -m venv .venv
```

Activate the virtual environment:

**Windows PowerShell**

``` powershell
.venv\Scripts\Activate.ps1
```

**macOS / Linux**

``` bash
source .venv/bin/activate
```

Install dependencies:

``` bash
python -m pip install -r requirements.txt
```

Create a `Backend/.env` file using the variable names expected by
`Backend/config.py`. Configure your Groq API key and Supabase URL/key
there. Do not commit this file or expose secret keys in frontend
environment variables.

Start the API:

``` bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend documentation will be available at:

`http://127.0.0.1:8000/docs`

### 3. Configure the frontend

Open a second terminal:

``` bash
cd Frontend
npm install
```

Create `Frontend/.env`:

``` env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the Vite development server:

``` bash
npm run dev
```

Open:

`http://localhost:5173`

## Environment Variables

### Frontend

  -------------------------------------------------------------------------
  Variable                Purpose                 Example
  ----------------------- ----------------------- -------------------------
  `VITE_API_BASE_URL`     Base URL of the FastAPI `http://127.0.0.1:8000`
                          backend                 

  -------------------------------------------------------------------------

For the deployed frontend, set this in Vercel to:

``` env
VITE_API_BASE_URL=https://briefready-api-v0og.onrender.com
```

### Backend

Configure the Supabase and Groq credentials using the exact variable
names defined in `Backend/config.py`. For deployment, add them through
the Render environment settings.

**Security:** Never commit `.env` files, Supabase service-role keys, or
Groq API keys. Keep private credentials exclusively on the backend.

## API Overview

The backend exposes endpoints for the main project workflow:

  -------------------------------------------------------------------------------------------------
  Method                  Endpoint                                          Purpose
  ----------------------- ------------------------------------------------- -----------------------
  `GET`                   `/`                                               API status

  `GET`                   `/health`                                         Health check

  `POST`                  `/api/analyze`                                    Analyze a client
                                                                            request

  `GET`                   `/api/projects`                                   List saved projects

  `GET`                   `/api/projects/{session_id}`                      Retrieve a project

  `GET`                   `/api/projects/{session_id}/questions`            Retrieve clarification
                                                                            questions

  `GET`                   `/api/projects/{session_id}/questions/download`   Download questionnaire
                                                                            PDF

  `POST`                  `/api/projects/{session_id}/use-initial-brief`    Skip clarifications and
                                                                            proceed with the
                                                                            initial brief

  `POST`                  `/api/clarifications/{session_id}`                Submit clarification
                                                                            answers

  `POST`                  `/api/projects/{session_id}/generate-brief`       Generate the refined
                                                                            brief

  `GET`                   `/api/projects/{session_id}/document`             Retrieve the project
                                                                            document

  `PUT`                   `/api/projects/{session_id}/document`             Save brief edits

  `POST`                  `/api/projects/{session_id}/finalize`             Confirm the brief

  `GET`                   `/api/projects/{session_id}/download`             Download the project
                                                                            brief PDF
  -------------------------------------------------------------------------------------------------

For request and response schemas, use the interactive [Swagger API
documentation](https://briefready-api-v0og.onrender.com/docs).

## Repository Structure

``` text
AKUMA_BriefReady/
├── Backend/
│   ├── tests/
│   ├── main.py
│   ├── pipeline.py
│   ├── classifier.py
│   ├── extractor.py
│   ├── gap_detector.py
│   ├── question_generator.py
│   ├── document_generator.py
│   ├── schemas.py
│   ├── session_store.py
│   ├── supabase_client.py
│   ├── model_client.py
│   ├── config.py
│   └── requirements.txt
│
└── Frontend/
    ├── public/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   ├── context/
    │   ├── data/
    │   ├── pages/
    │   └── styles/
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Deployment

### Frontend --- Vercel

-   Import the GitHub repository into Vercel.
-   Set the project root directory to `Frontend`.
-   Select the Vite framework preset.
-   Use `npm run build` as the build command and `dist` as the output
    directory.
-   Add `VITE_API_BASE_URL` with the deployed Render API URL.
-   Redeploy after changing environment variables.

### Backend --- Render

-   Create a Python web service from the GitHub repository.
-   Set the root directory to `Backend`.
-   Build command: `pip install -r requirements.txt`
-   Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
-   Add the required Groq and Supabase environment variables in Render.
-   Configure CORS to allow the deployed Vercel frontend domain.

## Current Workflow Notes

-   The questionnaire can be skipped when the user wants to proceed with
    the initial generated brief.
-   Questionnaire sharing uses the browser's native share functionality
    when available, with a clipboard fallback; it does not create a
    public client-response link.
-   The final brief PDF is available through the backend download
    endpoint after the brief has been prepared and confirmed.

## Contributing

Contributions, suggestions, and bug reports are welcome.

1.  Fork the repository.
2.  Create a feature branch: `git checkout -b feature/your-feature`.
3.  Commit your changes: `git commit -m "Add: your feature"`.
4.  Push the branch: `git push origin feature/your-feature`.
5.  Open a pull request.

## License

No license has been specified yet. All rights are reserved unless a
license is added to this repository.

------------------------------------------------------------------------

```{=html}
<p align="center">
```
`<strong>`{=html}AKUMA --- From client conversations to project
clarity.`</strong>`{=html}
```{=html}
</p>
```
