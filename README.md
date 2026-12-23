<div align="center">

# AKUMA — BriefReady

### From client conversations to project clarity.

**Transform unstructured client requests into clear, structured, review-ready project briefs with AI.**

<p>
  <a href="https://akuma-brief-ready.vercel.app/"><strong>🚀 Launch App</strong></a>
  &nbsp;·&nbsp;
  <a href="https://briefready-api-v0og.onrender.com/docs"><strong>📘 Explore API</strong></a>
  &nbsp;·&nbsp;
  <a href="#-getting-started"><strong>⚙️ Run Locally</strong></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Status-Live-brightgreen?style=for-the-badge" alt="Live status">
  <img src="https://img.shields.io/badge/Frontend-React%2019-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/AI-Groq-orange?style=for-the-badge" alt="Groq">
</p>

<p>
  <a href="https://akuma-brief-ready.vercel.app/">
    <img src="https://img.shields.io/badge/OPEN%20LIVE%20APPLICATION-Visit%20AKUMA-4F46E5?style=for-the-badge" alt="Open AKUMA">
  </a>
</p>

</div>

---

## ✨ What is AKUMA?

Client requirements rarely arrive as complete specifications. They often start as messages, rough ideas, or conversations with missing details.

**AKUMA (BriefReady)** turns those requests into organized project documentation. It uses an AI-assisted workflow to understand the request, identify information gaps, ask focused clarification questions, and generate an editable project brief.

Whether you are a freelancer clarifying a new client project or a team defining project scope, AKUMA helps make expectations easier to understand before development begins.

## 🎯 The workflow

```mermaid
flowchart TD
    A([Paste client request]) --> B[AI analyzes the request]
    B --> C[Extract requirements and detect gaps]
    C --> D{Need clarification?}
    D -->|Yes| E[Generate client questionnaire]
    E --> F[Answer and submit questions]
    F --> G[Generate refined project brief]
    D -->|Skip questionnaire| H[Use initial project brief]
    G --> I[Review and edit]
    H --> I
    I --> J[Confirm final brief]
    J --> K([Download PDF])
```

## 🚀 Explore the features

<details open>
<summary><strong>🧠 AI-powered requirement analysis</strong></summary>

- Understands unstructured client descriptions.
- Extracts project context and requirements.
- Detects missing or ambiguous information.
- Organizes the analysis into structured data.

</details>

<details>
<summary><strong>💬 Intelligent clarification questionnaire</strong></summary>

- Generates focused clarification questions.
- Supports required and optional questions.
- Lets users copy all questions together.
- Supports sharing through the browser's native share feature when available.
- Generates a downloadable questionnaire PDF.

</details>

<details>
<summary><strong>⏭️ Skip questionnaire when details are sufficient</strong></summary>

Already have enough information? Skip the clarification step and proceed directly to the initial project brief for review.

</details>

<details>
<summary><strong>📝 Review and edit the project brief</strong></summary>

Review and update the generated project title, overview, requirements, deliverables, assumptions, constraints, and acceptance criteria before final confirmation.

</details>

<details>
<summary><strong>📄 Finalize and export</strong></summary>

Confirm the project brief and download a clean PDF for sharing and project documentation.

</details>

## 🧾 What does the brief contain?

| Section | What it captures |
|---|---|
| Project overview | Purpose, context, and goals |
| Functional requirements | Features and expected behavior |
| Non-functional requirements | Performance, usability, security, and quality expectations |
| Deliverables | Expected outputs and project components |
| Assumptions | Details treated as valid unless clarified |
| Constraints | Known limitations and boundaries |
| Acceptance criteria | Conditions used to determine completion |

## 🖥️ Live application

| Service | Link |
|---|---|
| **AKUMA Frontend** | [akuma-brief-ready.vercel.app](https://akuma-brief-ready.vercel.app/) |
| **Backend API** | [briefready-api-v0og.onrender.com](https://briefready-api-v0og.onrender.com/) |
| **Interactive API docs** | [Swagger UI](https://briefready-api-v0og.onrender.com/docs) |
| **OpenAPI schema** | [openapi.json](https://briefready-api-v0og.onrender.com/openapi.json) |

> **Deployment note:** The frontend is hosted on Vercel and the API on Render. On free hosting tiers, the first backend request after inactivity may take longer while the service wakes up.

## 🧰 Technology stack

<div align="center">

| Area | Tools |
|---|---|
| Frontend | React 19 · Vite · Tailwind CSS · React Router · Lucide React |
| Backend | Python · FastAPI · Pydantic · Uvicorn |
| AI integration | Groq API · OpenAI-compatible client |
| Database | Supabase |
| PDF generation | ReportLab |
| Deployment | Vercel · Render |

</div>

## 🏗️ System architecture

```mermaid
flowchart LR
    U[User] --> FE[React + Vite<br/>Vercel]
    FE -->|HTTP / JSON| API[FastAPI<br/>Render]
    API --> AI[Groq AI pipeline]
    API <--> DB[(Supabase)]
    AI --> DOC[Structured project brief]
    DOC --> PDF[PDF generation]
    PDF --> FE
```

## ⚡ Getting started

### Prerequisites

- Node.js and npm
- Python 3.11 or newer
- A Supabase project
- A Groq API key

### 1. Clone the repository

```bash
git clone https://github.com/subhrank09/AKUMA_BriefReady.git
cd AKUMA_BriefReady
```

### 2. Set up the backend

```bash
cd Backend
python -m venv .venv
```

Activate the virtual environment:

**Windows PowerShell**
```powershell
.venv\Scripts\Activate.ps1
```

**macOS / Linux**
```bash
source .venv/bin/activate
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Create `Backend/.env` and provide the Groq and Supabase settings using the exact variable names expected by `Backend/config.py`.

Start the API:

```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

API documentation: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 3. Set up the frontend

Open a second terminal:

```bash
cd Frontend
npm install
```

Create `Frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## 🔐 Environment configuration

<details>
<summary><strong>Frontend environment variable</strong></summary>

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Base URL of the FastAPI backend |

Local:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Production (Vercel):

```env
VITE_API_BASE_URL=https://briefready-api-v0og.onrender.com
```

</details>

<details>
<summary><strong>Backend environment variables</strong></summary>

Configure the Groq API and Supabase credentials using the variable names defined in `Backend/config.py`. Add production secrets through Render's Environment settings.

**Security checklist**

- [ ] Keep `.env` files out of Git.
- [ ] Never expose Groq API keys in frontend code.
- [ ] Never expose Supabase service-role keys in `VITE_` variables.
- [ ] Store production secrets in Render environment settings.

</details>

## 🔌 API reference

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/` | API status |
| `GET` | `/health` | Health check |
| `POST` | `/api/analyze` | Analyze a client request |
| `GET` | `/api/projects` | List saved projects |
| `GET` | `/api/projects/{session_id}` | Retrieve a project |
| `GET` | `/api/projects/{session_id}/questions` | Get clarification questions |
| `GET` | `/api/projects/{session_id}/questions/download` | Download questionnaire PDF |
| `POST` | `/api/projects/{session_id}/use-initial-brief` | Skip clarifications and use initial brief |
| `POST` | `/api/clarifications/{session_id}` | Submit clarification answers |
| `POST` | `/api/projects/{session_id}/generate-brief` | Generate refined brief |
| `GET` | `/api/projects/{session_id}/document` | Retrieve project document |
| `PUT` | `/api/projects/{session_id}/document` | Save brief edits |
| `POST` | `/api/projects/{session_id}/finalize` | Finalize the brief |
| `GET` | `/api/projects/{session_id}/download` | Download final brief PDF |

Explore request and response schemas in the [interactive Swagger documentation](https://briefready-api-v0og.onrender.com/docs).

## 📁 Project structure

```text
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

## ☁️ Deployment

<details>
<summary><strong>Deploy the frontend to Vercel</strong></summary>

1. Import the GitHub repository into Vercel.
2. Set **Root Directory** to `Frontend`.
3. Select the Vite framework preset.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Add `VITE_API_BASE_URL` with the Render backend URL.
7. Deploy or redeploy after changing environment variables.

</details>

<details>
<summary><strong>Deploy the backend to Render</strong></summary>

1. Create a web service connected to the GitHub repository.
2. Set **Root Directory** to `Backend`.
3. Build command: `pip install -r requirements.txt`.
4. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`.
5. Add the required Groq and Supabase environment variables.
6. Configure FastAPI CORS to allow the deployed Vercel frontend domain.

</details>

## 🧪 Test the main workflows

Use this checklist to verify the application after deployment:

- [ ] Open the live frontend.
- [ ] Submit a sample client request.
- [ ] Verify AI analysis and requirement extraction.
- [ ] Test the questionnaire workflow.
- [ ] Download, copy, and try sharing the questionnaire.
- [ ] Test the skip-questionnaire workflow.
- [ ] Edit and save the generated brief.
- [ ] Confirm the final brief.
- [ ] Download the final PDF.

## ⚠️ Current workflow notes

- Skipping the questionnaire uses the initial generated brief; it does not create clarification answers.
- Questionnaire sharing uses the browser's native share feature when supported, with a clipboard fallback. It does not currently create a public client-response link.
- The final project brief PDF is available after the brief has been prepared and confirmed.

## 🤝 Contributing

Contributions, suggestions, and bug reports are welcome.

1. Fork the repository.
2. Create a branch: `git checkout -b feature/your-feature`.
3. Commit your changes: `git commit -m "Add: your feature"`.
4. Push your branch: `git push origin feature/your-feature`.
5. Open a pull request.

## 👥 Team & Contributors

Built collaboratively by the AKUMA team.

| Team Member | Workstream |
|---|---|
| Kumkum Kumari | Frontend |
| Subhrank Priya | Backend |
| Dipal Raj | AI and QA |

## 📄 License

No license has been specified for this repository yet. All rights are reserved unless a license is added.

---

<div align="center">

### AKUMA — BriefReady

**Less ambiguity. Better requirements. Clearer projects.**

[🌐 Open the application](https://akuma-brief-ready.vercel.app/) · [📘 API documentation](https://briefready-api-v0og.onrender.com/docs)

<sub>Built to make project discovery and scope definition easier.</sub>

</div>
