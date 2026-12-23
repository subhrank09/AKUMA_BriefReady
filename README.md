# AKUMA — BriefReady

**Turn unstructured client requests into clear, review-ready project
briefs.**

AKUMA (BriefReady) is an AI-powered requirements analysis platform for
freelancers and project teams. It analyzes client requests, extracts
project requirements, identifies missing information, generates
clarification questions, and creates an editable project brief that can
be reviewed, finalized, and exported as a PDF.

**Live application:** https://akuma-brief-ready.vercel.app/  
**Backend API:** https://briefready-api-v0og.onrender.com/  
**API documentation:** https://briefready-api-v0og.onrender.com/docs

------------------------------------------------------------------------

## Overview

Client requirements often arrive as informal messages with incomplete
scope, unclear expectations, and missing technical details. AKUMA helps
turn those conversations into a structured project document through an
AI-assisted workflow.

### How it works

1.  **Submit a client request** — Paste the client’s project
    description.
2.  **Analyze requirements** — AI extracts the project context and
    identifies information gaps.
3.  **Clarify or skip** — Answer the generated questions, or skip the
    questionnaire and proceed with the initial brief.
4.  **Review and edit** — Inspect and modify the generated project
    brief.
5.  **Confirm and export** — Finalize the brief and download the PDF.

## Features

- AI-powered analysis of unstructured client requests.
- Structured extraction of project requirements.
- Detection of missing or ambiguous information.
- Generated clarification questionnaire with required and optional
  questions.
- Downloadable client questionnaire PDF.
- Share and copy questionnaire questions using browser capabilities.
- Skip-questionnaire workflow for requests with sufficient detail.
- Editable project brief before final confirmation.
- PDF export of the finalized project brief.
- Persistent project sessions using Supabase.

## Project Brief Output

Each generated brief can include:

- Project title and overview
- Project category
- Functional requirements
- Non-functional requirements
- Deliverables
- Assumptions
- Constraints
- Acceptance criteria

## Technology Stack

| Layer            | Technologies                                             |
|------------------|----------------------------------------------------------|
| Frontend         | React 19, Vite, Tailwind CSS, React Router, Lucide React |
| Backend          | Python, FastAPI, Pydantic, Uvicorn                       |
| AI               | Groq API, OpenAI-compatible client                       |
| Database         | Supabase                                                 |
| PDF generation   | ReportLab                                                |
| Frontend hosting | Vercel                                                   |
| Backend hosting  | Render                                                   |

## Architecture

``` text
Client / Freelancer
       |
       v
React + Vite Frontend (Vercel)
       |
       | HTTP / JSON
       v
FastAPI Backend (Render)
       |
       +--------------------+
       |                    |
       v                    v
Groq AI Pipeline         Supabase
       |                 Project data
       v
Structured Project Brief
       |
       v
PDF Export
```

## Live Deployment

| Component        | URL                                           |
|------------------|-----------------------------------------------|
| Frontend         | https://akuma-brief-ready.vercel.app/         |
| Backend          | https://briefready-api-v0og.onrender.com/     |
| Swagger API docs | https://briefready-api-v0og.onrender.com/docs |

The backend is hosted on Render and the frontend is deployed on Vercel.
On free hosting tiers, the first backend request after a period of
inactivity may take longer while the service starts.

## Run Locally

### Prerequisites

- Node.js and npm
- Python 3.11 or newer
- A Supabase project
- A Groq API key

### 1. Clone the repository

``` bash
git clone https://github.com/subhrank09/AKUMA_BriefReady.git
cd AKUMA_BriefReady
```

### 2. Set up the backend

``` bash
cd Backend
python -m venv .venv
```

Activate the virtual environment.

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

Create a `Backend/.env` file and add the Supabase and Groq configuration
using the exact variable names expected by `Backend/config.py`.

Start the backend:

``` bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend API documentation:

http://127.0.0.1:8000/docs

### 3. Set up the frontend

Open a second terminal:

``` bash
cd Frontend
npm install
```

Create `Frontend/.env`:

``` env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

``` bash
npm run dev
```

Open the local application:

http://localhost:5173

## Environment Variables

### Frontend

| Variable            | Purpose                  | Local value             |
|---------------------|--------------------------|-------------------------|
| `VITE_API_BASE_URL` | FastAPI backend base URL | `http://127.0.0.1:8000` |

For the deployed Vercel project, set:

``` env
VITE_API_BASE_URL=https://briefready-api-v0og.onrender.com
```

### Backend

Configure the Groq and Supabase credentials using the variable names
defined in `Backend/config.py`. Add production secrets through the
Render environment settings.

**Security:** Never commit `.env` files, Groq API keys, Supabase
service-role keys, or other private credentials. Do not expose backend
secrets through `VITE_` variables.

## API Endpoints

| Method | Endpoint                                        | Description                                   |
|--------|-------------------------------------------------|-----------------------------------------------|
| `GET`  | `/`                                             | API status                                    |
| `GET`  | `/health`                                       | Health check                                  |
| `POST` | `/api/analyze`                                  | Analyze a client request                      |
| `GET`  | `/api/projects`                                 | List saved projects                           |
| `GET`  | `/api/projects/{session_id}`                    | Retrieve a project                            |
| `GET`  | `/api/projects/{session_id}/questions`          | Retrieve clarification questions              |
| `GET`  | `/api/projects/{session_id}/questions/download` | Download questionnaire PDF                    |
| `POST` | `/api/projects/{session_id}/use-initial-brief`  | Skip clarifications and use the initial brief |
| `POST` | `/api/clarifications/{session_id}`              | Submit clarification answers                  |
| `POST` | `/api/projects/{session_id}/generate-brief`     | Generate the refined brief                    |
| `GET`  | `/api/projects/{session_id}/document`           | Retrieve the project document                 |
| `PUT`  | `/api/projects/{session_id}/document`           | Save brief edits                              |
| `POST` | `/api/projects/{session_id}/finalize`           | Finalize the brief                            |
| `GET`  | `/api/projects/{session_id}/download`           | Download project brief PDF                    |

For full request and response schemas, visit the [interactive API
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

### Frontend — Vercel

1.  Import the GitHub repository into Vercel.
2.  Set the root directory to `Frontend`.
3.  Select the Vite framework preset.
4.  Set the build command to `npm run build`.
5.  Set the output directory to `dist`.
6.  Add `VITE_API_BASE_URL` with the Render backend URL.
7.  Deploy or redeploy after changing environment variables.

### Backend — Render

1.  Create a web service connected to the GitHub repository.
2.  Set the root directory to `Backend`.
3.  Set the build command to `pip install -r requirements.txt`.
4.  Set the start command to
    `uvicorn main:app --host 0.0.0.0 --port $PORT`.
5.  Add the required Groq and Supabase environment variables.
6.  Configure FastAPI CORS to allow the deployed Vercel frontend domain.

## Workflow Notes

- Skipping the questionnaire proceeds with the initial generated brief;
  it does not create client answers.
- Questionnaire sharing uses the browser’s native share feature when
  available, with a clipboard fallback. It does not currently create a
  public client-response link.
- The final project brief can be downloaded as a PDF after it has been
  prepared and confirmed.

## Contributing

Suggestions, bug reports, and improvements are welcome.

1.  Fork the repository.
2.  Create a branch: `git checkout -b feature/your-feature`.
3.  Commit your changes: `git commit -m "Add: your feature"`.
4.  Push your branch: `git push origin feature/your-feature`.
5.  Open a pull request.

## License

No license has been specified for this repository yet. All rights are
reserved unless a license is added.

------------------------------------------------------------------------

**AKUMA — From client conversations to project clarity.**
