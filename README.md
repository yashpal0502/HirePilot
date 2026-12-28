# HirePilot

An AI-assisted recruitment management system. Recruiters manage jobs and candidates, import messy candidate spreadsheets safely, and talk to an assistant that answers from **live database records** and from **uploaded HR policy documents**, cites where policy answers came from, admits when it does not know, and **never changes data without explicit approval**.

I built HirePilot as a learning project to understand how to combine a conventional full-stack application with a retrieval-augmented (RAG) language-model assistant in a way that is reliable and safe. A detailed write-up of the design, evaluation and lessons learned is in [REPORT.md](REPORT.md).

---

## Features

### Recruitment management

- Email/password authentication (Supabase Auth), with password reset
- **Jobs:** create, view, update, delete; status of `open`, `closed` or `on_hold`
- **Candidates:** create, view, update, delete; resume PDF upload and in-app viewing
- **Hiring pipeline:** `applied → screening → interview → technical_interview → hr_interview → selected / rejected`
- **Dashboard:** summary statistics, candidates per stage, jobs by status, application trend, recent candidates, active jobs

### Safe candidate import (CSV)

A multi-step flow so bad data never reaches the database unreviewed:

1. **Upload** the CSV
2. **Clean:** trims names, lowercases emails, normalises phone numbers, parses skills lists, normalises stage names
3. **Validate:** required columns, email format, experience, notice period, allowed stages
4. **Detect duplicates:** within the file and against existing records
5. **Preview** every row with its errors
6. **Confirm** and import in a single atomic database transaction
7. **Import history** for every batch (imported / failed counts, status)

### AI assistant

The assistant runs as a [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) graph that classifies each question and routes it:

| Intent                  | Example                                               | How it is answered                                                                                                                                                    |
| ----------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Recruitment (live data) | "How many candidates are in the interview stage?"     | The language model is only used to pick one of a fixed set of query types and extract parameters. Code then runs a scoped database query. The model never writes SQL. |
| HR policy (documents)   | "How many paid sick days do full-time employees get?" | RAG over an HR policy PDF. The answer comes with source file and page, or an explicit "I could not find sufficient information…" message.                             |
| Recruitment action      | "Move Rahul Sharma to interview"                      | The assistant creates a **pending proposal**. Nothing changes until the user clicks **Approve**.                                                                      |
| General                 | "How do I write a good job description?"              | Plain model answer with no sources and an instruction not to invent company-specific facts.                                                                           |

Supported live-data queries:

- Total candidates, and candidates by stage
- Open jobs
- Candidates by skill
- Candidates for a job, by job title or ID ("Who applied for the Data Analyst role?")
- Combined search by skill, stage and notice period ("Python candidates who can join within 30 days")

Other assistant behaviour:

- **Duplicate names:** if a stage command matches several candidates, the assistant lists their emails so you can send the command again with one of them.
- **Policy retry:** if the first policy search finds no answer, the question is rewritten once and searched again.

### Safety design

- **Propose → approve → execute.** The model can only create a `pending_actions` row. Approving calls a database function that re-checks ownership, confirms the proposal is still pending, and confirms the candidate's stage has not changed since the proposal was made.
- **User-scoped data access.** Every request builds a database client from the caller's own JWT, and queries are filtered by `created_by`.
- **Constrained model output.** Parsed intents are validated with Pydantic against allowed query types, parameters and stages. Unexpected or missing parameters are rejected.
- **Abstention.** If retrieval finds nothing within the distance threshold, or the model reports insufficient evidence, the policy question is retried once. If that also fails, no sources are shown and the answer says so.

---

## Architecture

```
┌────────────────────┐        JWT         ┌──────────────────────────────┐
│  React (Vite)      │ ─────────────────▶ │  FastAPI backend             │
│  Tailwind, Recharts│                    │                              │
│  Supabase JS (auth │ ◀───────────────── │  /api/jobs  /api/candidates  │
│  + resume storage) │       JSON         │  /api/imports /api/dashboard │
└────────────────────┘                    │  /api/assistant              │
                                          │  /api/recruitment-actions    │
                                          └──────┬───────────┬───────────┘
                                                 │           │
                          user-scoped client     │           │  LangChain
                                                 ▼           ▼
                                   ┌──────────────────┐  ┌────────────────────────┐
                                   │ Supabase         │  │ Ollama (local)         │
                                   │ Postgres + Auth  │  │  • chat model          │
                                   │ + Storage + RPC  │  │  • embedding model     │
                                   └──────────────────┘  └───────────┬────────────┘
                                                                     │
                                                          ┌──────────▼───────────┐
                                                          │ ChromaDB (local)     │
                                                          │ HR policy chunks     │
                                                          └──────────────────────┘
```

**Assistant request flow (`POST /api/assistant/query`)**

```
START ─▶ classify (rules + LLM)
           ├─▶ recruitment ─▶ parse_action ─┬─▶ create_proposal (pending) ─▶ user approves / rejects
           │                                │ not an action
           │                                ▼
           │                           parse_query ─┬─▶ run_query (scoped DB query)
           │                                        ├─▶ resolve_job ─▶ run_query
           │                                        ├─▶ search_candidates
           │                                        └─▶ end (not understood)
           ├─▶ hr_policy ──▶ retrieve + answer ─┬─▶ answer with sources
           │                     ▲              │ not found (first time only)
           │                     └─ rewrite_question
           └─▶ general ────▶ LLM (no sources)
```

The graph is defined in `backend/app/ai/graph/`: `state.py` holds the data passed between steps, `nodes.py` has one function per step and `workflow.py` connects them.

---

## Tech stack

| Layer                     | Technology                                                                                    |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| Frontend                  | React 19, Vite, React Router, Tailwind CSS 4, Recharts, Framer Motion, Axios, react-hot-toast |
| Backend                   | Python, FastAPI, LangGraph, Pydantic, pandas                                                  |
| Database / Auth / Storage | Supabase (Postgres, Row-level security, Auth, Storage)                                        |
| LLM runtime               | Ollama (default chat model `llama3.2`)                                                        |
| Embeddings                | Ollama `bge-m3`                                                                               |
| Vector store              | ChromaDB via LangChain                                                                        |
| PDF processing            | pypdf, LangChain text splitters                                                               |

---

## Project structure

```
HirePilot/
├── backend/
│   ├── app/
│   │   ├── main.py                      # FastAPI app, CORS, routers, health checks
│   │   ├── core/                        # settings, auth dependency, Supabase clients
│   │   ├── api/routes/                  # jobs, candidates, imports, dashboard,
│   │   │                                #   aiAssistant, recruitment_actions
│   │   ├── schemas/                     # Pydantic request/response models
│   │   ├── services/                    # business logic: candidates, jobs, CSV cleaning /
│   │   │                                #   validation / duplicates, imports, query + action services
│   │   └── ai/
│   │       ├── graph/               # LangGraph assistant: state, nodes, workflow
│   │       ├── query_classifier.py      # recruitment | hr_policy | general
│   │       ├── query_parser.py          # question → validated query type + parameters
│   │       ├── recruitment_action_parser.py
│   │       ├── llm_service.py, providers/
│   │       └── rag/                     # loader, splitter, embeddings, Chroma store,
│   │                                    #   retriever, context builder, prompts, service
│   ├── evaluation/                      # RAG evaluation: dataset, scripts, reports
│   ├── tests/                       # automated tests for the assistant
│   ├── test_*.py                    # manual check scripts
│   └── requirements.txt
├── requirements.txt                 # backend Python dependencies
└── frontend/
    └── src/
        ├── pages/                       # Home, Login, Dashboard, Jobs, Candidates,
        │                                #   ImportCandidates, Assistant, ...
        ├── components/                  # candidates, jobs, imports, dashboard, layout
        ├── services/                    # api client, auth, import, assistant services
        └── context/AuthContext.jsx
```

---

## Getting started

### Prerequisites

- Python 3.10+
- Node.js 18+
- A [Supabase](https://supabase.com) project
- [Ollama](https://ollama.com) installed and running

### 1. Pull the local models

```bash
ollama pull llama3.2
ollama pull bge-m3
```

### 2. Set up Supabase

Create a project, then create the database objects the code expects (see [Database requirements](#database-requirements)). In Storage, create a bucket named **`candidate-resumes`**. In Authentication, enable email/password sign-in.

### 3. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r ../requirements.txt
```

Create `backend/.env`:

```env
SUPABASE_URL=https://<your-project>.supabase.co
SUPABASE_KEY=<your-anon-public-key>
FRONTEND_URL=http://localhost:5173

# Optional (defaults shown)
LLM_PROVIDER=ollama
LLM_MODEL=llama3.2:latest
OLLAMA_BASE_URL=http://localhost:11434
LLM_TEMPERATURE=0
LLM_NUM_CTX=4096
EMBEDDING_MODEL=bge-m3:latest
CHROMA_COLLECTION_NAME=hirepilot_hr_policies
RETRIEVAL_DISTANCE_THRESHOLD=0.85
```

> Use the Supabase **anon** key. The backend creates a client scoped to each user's JWT, so row-level security applies. Do not use the service-role key.
>
> `RETRIEVAL_DISTANCE_THRESHOLD` defaults to `1.0` in code. The evaluation reports in this repo were produced with `0.85`, so set it explicitly to reproduce them.

Start the API:

```bash
uvicorn app.main:app --reload --port 8000
```

Interactive API docs: http://localhost:8000/docs

### 4. Load the HR policy document

1. Put your policy PDF at `backend/data/hr_policy.pdf` (the `data/` folder is git-ignored).
2. From `backend/`, run the ingestion script, which loads, cleans, chunks (1000 characters, 200 overlap), embeds and stores the document in Chroma:

```bash
python test_chroma_store.py
```

The vector store is persisted to `chroma_db/` in the project root. If you change the loader, splitter or embedding model, delete that folder and re-ingest.

### 5. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-public-key>
```

```bash
npm run dev
```

Open http://localhost:5173, register an account, create a job, then import or add candidates.

> The API base URL is currently hard-coded to `http://localhost:8000` in `frontend/src/services/api.js`.

---

## Database requirements

The code expects these Supabase objects. Keep your schema in version control (for example `supabase/schema.sql`) so the project can be recreated.

**Tables**

| Table             | Columns used by the code                                                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `jobs`            | `id`, `title`, `department`, `location`, `description`, `status` (`open` / `closed` / `on_hold`), `created_by`, `created_at`                                        |
| `candidates`      | `id`, `job_id`, `full_name`, `email`, `phone`, `experience`, `skills` (text array), `notice_period_days`, `current_stage`, `resume_url`, `created_by`, `created_at` |
| `pending_actions` | `id`, `candidate_id`, `action_type`, `old_value` (jsonb), `new_value` (jsonb), `status` (`pending` / `executed` / `rejected`), `proposed_by`, `created_at`          |
| `import_batches`  | `id`, `user_id`, `job_id`, `filename`, `total_records`, `imported_records`, `failed_records`, `status`, `created_at`                                                |
| `users`           | `id` (used by the database health check)                                                                                                                            |

**Database functions (called through `rpc`)**

| Function                                           | Purpose                                                                                                                                           |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `execute_candidate_stage_action(p_action_id)`      | Applies an approved proposal. Must verify the caller owns it, that it is still pending, and that the candidate's stage still matches `old_value`. |
| `reject_candidate_stage_action(p_action_id)`       | Marks a proposal as rejected.                                                                                                                     |
| `import_candidates_atomic(p_job_id, p_candidates)` | Inserts a batch of candidates in one transaction.                                                                                                 |

Enable row-level security on every table so that users can only read and write their own rows.

---

## CSV format

Required columns: `full_name`, `email`, `phone`, `experience`, `skills`, `current_stage`. Optional: `notice_period_days`.

```csv
full_name,email,phone,experience,skills,current_stage,notice_period_days
  rahul   sharma ,Rahul.Sharma@Example.com,+91 98765-43210,3.5,"Python; SQL, React",Technical Interview,30
Priya Nair,priya.nair@example.com,(022) 555 0199,2,"Java,Spring",screening,15
Priya Nair,PRIYA.NAIR@example.com,9876543210,two,,hired,abc
```

What the cleaner and validator do with the sample above:

- Extra spaces and mixed case in names and emails are normalised
- Phone numbers are reduced to digits (and an optional leading `+`)
- `Python; SQL, React` becomes `["Python", "SQL", "React"]`
- `Technical Interview` becomes `technical_interview`
- The third row is flagged as invalid: duplicate email, unreadable experience (`two` is treated as missing, and experience is required), and an unknown stage (`hired`)
- Its non-numeric notice period (`abc`) is silently converted to empty rather than flagged (see limitations)

Nothing is written to the database until you review the preview and confirm.

---

## API overview

All endpoints except the health checks require `Authorization: Bearer <supabase-access-token>`.

| Area       | Endpoints                                                                                                                          |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Jobs       | `POST/GET /api/jobs/`, `GET/PATCH/DELETE /api/jobs/{id}`                                                                           |
| Candidates | `POST/GET /api/candidates/`, `GET/PATCH/DELETE /api/candidates/{id}`                                                               |
| Imports    | `POST /api/imports/upload`, `/preview`, `/confirm`, `GET /history`, `/history/{id}`                                                |
| Dashboard  | `GET /api/dashboard/stats`, `/recent-candidates`, `/active-jobs`, `/stage-distribution`, `/job-distribution`, `/application-trend` |
| Assistant  | `POST /api/assistant/query` (intelligent router), `/ask` (policy RAG only), `/recruitment-query` (structured live-data queries)    |
| Actions    | `POST /api/recruitment-actions/propose`, `GET /pending`, `POST /{id}/approve`, `POST /{id}/reject`                                 |
| Health     | `GET /health`, `GET /health/database`                                                                                              |

---

## Evaluation

The RAG pipeline is evaluated against a labelled set of 49 questions (`backend/evaluation/datasets/rag_evaluation_dataset.json`) covering factual, paraphrased, multi-fact, near-miss, false-premise and unsupported questions.

Run from `backend/` (Ollama must be running and the policy PDF ingested):

```bash
python -m evaluation.retrieval.analyze_distances     # inspect distance distributions
python -m evaluation.retrieval.evaluate_thresholds   # sweep thresholds
python -m evaluation.retrieval.evaluate_retrieval    # retrieval metrics
python -m evaluation.generation.evaluate_generation  # end-to-end answer quality
```

These scripts test the RAG pipeline directly, so they do not include the assistant's policy retry.

Reports are written to `backend/evaluation/reports/`. Results from the latest run (embedding model `bge-m3`, chat model `llama3.2`, top-k 4, threshold 0.85, 47 chunks):

| Metric                                                 | Result         |
| ------------------------------------------------------ | -------------- |
| Retrieval hit rate @4 (40 retrievable questions)       | 87.5%          |
| Retrieval MRR                                          | 0.875          |
| Retrieval false-positive rate on unsupported questions | 22.2% (2 of 9) |
| Answer pass rate                                       | 85.7%          |
| Behaviour accuracy (answer vs abstain)                 | 89.8%          |
| False abstention rate                                  | 11.4%          |
| False answer rate                                      | 7.1%           |
| Source recall / precision                              | 88.6% / 74.3%  |

Weakest categories are paraphrased and multi-fact questions (50% pass rate each) and false-premise questions (0%). See [REPORT.md](REPORT.md) for analysis. The generation run uses the same local model as its judge, so treat the judged score as a signal rather than ground truth.

## Tests

The automated tests replace Ollama and Supabase with fakes, so they do not need a running model or database. Run them from `backend/` (with `backend/.env` in place):

```bash
python -m pytest tests
```

They cover graph routing, stage commands, job lookup, duplicate names, combined search and the policy retry. They do not check how well the local model understands a question.

The `test_*.py` files directly in `backend/` are manual check scripts; some need Ollama running.

---

## Known limitations

- Supports one HR policy PDF workflow through a script; there is no in-app document upload yet
- The assistant is a fixed graph with a set list of query types, not a free-form tool-calling agent
- Question understanding depends on a small local model, which can misread some wordings
- Only the combined candidate search returns a readable, labelled reply; other live-data answers are short summaries built by the frontend
- Only one action type exists: changing a candidate's stage
- A non-numeric `notice_period_days` value in a CSV is turned into an empty value instead of being reported as an error
- Single-turn conversations: no memory of earlier messages
- Requires local Ollama models; no hosted LLM provider yet
- Candidates that share both name and email cannot be told apart in a stage command

## Roadmap

- Conversation memory
- Tool-calling agent loop with the same approval safeguards
- Hosted LLM provider option and response streaming
- In-app policy document upload and management
- More action types (job status, notes, interview scheduling)
- Automated end-to-end tests and CI
- Schema migrations committed to the repository
