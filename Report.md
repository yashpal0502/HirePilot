# HirePilot: Project Report

**An AI-assisted recruitment management system with a safe, source-citing assistant**

---

## 1. Summary

HirePilot is a full-stack web application that lets a recruiter manage jobs and candidates, import messy candidate spreadsheets safely, and ask an AI assistant questions about live recruitment data and company HR policy. The assistant is designed around three rules:

1. **Ground every answer.** Live-data answers come from database queries run by code. Policy answers come from retrieved document passages with the file and page cited.
2. **Say "I don't know."** When the evidence is missing, the assistant abstains instead of guessing.
3. **Never change data without approval.** The model may only _propose_ a change. A human approves it, and the database re-checks permissions and state before applying it.

I built the project to learn how to combine a conventional CRUD application with a retrieval-augmented language-model assistant, and, above all, how to _measure_ whether that assistant is reliable rather than assuming it is. This report describes the problem, design, implementation, evaluation results, failures, and what I would do next.

---

## 2. Problem and Objectives

Recruiters often track candidates in spreadsheets with inconsistent names, emails, phone formats, skills lists and stage labels. Questions such as "how many people are in the interview stage?" require manual filtering, and questions about company rules require searching through a handbook.

**Objectives**

| #   | Objective                                                                                     | Outcome                             |
| --- | --------------------------------------------------------------------------------------------- | ----------------------------------- |
| O1  | Provide CRUD for jobs and candidates with a hiring pipeline                                   | Achieved                            |
| O2  | Import messy CSV data with cleaning, validation, duplicate detection and review before commit | Achieved                            |
| O3  | Answer questions about live data without letting the model touch SQL                          | Achieved for a fixed set of queries |
| O4  | Answer policy questions from a document, with citations and abstention                        | Achieved, measured on 49 questions  |
| O5  | Allow AI-proposed changes only after explicit user approval, enforced server-side             | Achieved for stage changes          |
| O6  | Evaluate retrieval and generation quality quantitatively                                      | Achieved                            |

**Non-goals:** multi-tenant organisations with roles, email or calendar integration, and a fully autonomous agent.

---

## 3. System Overview

### 3.1 Components

- **Frontend:** React 19 with Vite, React Router, Tailwind CSS, Recharts. It talks to Supabase directly for authentication and resume storage, and to the FastAPI backend for everything else, sending the user's JWT with each request.
- **Backend:** FastAPI organised into routes (HTTP), schemas (validation), services (business logic) and an `ai` package (classification, parsing, RAG). A LangGraph graph (`ai/graph`) controls the assistant's flow.
- **Data:** Supabase Postgres with row-level security, Supabase Auth and Storage (resume PDFs).
- **AI runtime:** Ollama running a local chat model (`llama3.2`) and a local embedding model (`bge-m3`), accessed through LangChain. A provider abstraction (`LLMService` and `BaseLLMProvider`) allows other providers to be added.
- **Vector store:** ChromaDB persisted on disk.

### 3.2 Data model

| Entity            | Purpose                               | Key fields                                                                                             |
| ----------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `jobs`            | Open positions                        | title, department, location, description, status (`open`, `closed`, `on_hold`), `created_by`           |
| `candidates`      | Applicants                            | job, name, email, phone, experience, skills[], notice period, current stage, resume path, `created_by` |
| `pending_actions` | AI-proposed changes awaiting approval | candidate, action type, old value, new value, status, proposer                                         |
| `import_batches`  | One row per CSV import                | file name, totals, imported/failed counts, status                                                      |

Hiring stages: `applied`, `screening`, `interview`, `technical_interview`, `hr_interview`, `selected`, `rejected`.

### 3.3 Assistant request flow

```
question ─▶ classify ─┬─ recruitment ─▶ action parser ─▶ pending proposal ─▶ [user approves] ─▶ DB function
                      │                      │ (not an action)
                      │                      ▼
                      │                query parser ─▶ validate ─┬─▶ scoped DB query
                      │                                          ├─▶ find job by title ─▶ scoped DB query
                      │                                          └─▶ combined candidate search
                      ├─ hr_policy ───▶ retrieve ─▶ LLM ─▶ answer + sources
                      │                    ▲          │ not found (first time only)
                      │                    └─ rewrite the search query
                      └─ general ─────▶ LLM (no sources, no invented company facts)
```

---

## 4. Design Decisions

### 4.1 The model never writes SQL

For live-data questions, the language model is used only for _understanding_: it picks one of the allowed query types and extracts parameters as JSON. Code then validates the output and runs a fixed, parameterised query.

- **Why:** model-generated SQL can be wrong, can leak data across users, and is hard to audit.
- **How it is enforced:** the parser rejects unknown query types, unexpected parameters, missing parameters, and stage values outside the allowed set. Each query function filters by the authenticated user (`created_by`).
- **Trade-off:** the assistant can only answer questions that map to the implemented queries. Flexibility was traded for predictability and safety.

### 4.2 Propose, approve, execute

State-changing requests such as "move Rahul Sharma to interview" never write directly.

1. The action parser extracts `{action_type, candidate_name, target_stage}` and it is validated against allowed values.
2. The service finds the candidate (scoped to the user), rejects unknown candidates, lists the matching emails when a name is ambiguous, rejects a no-op (already in that stage), and rejects a duplicate pending proposal.
3. It stores a `pending_actions` row with the old and new values. **The candidate is not modified.**
4. The UI shows the proposed change with **Approve** and **Reject** buttons.
5. Approval calls a database function that verifies the caller is authorised, the proposal is still pending, and the candidate's stage still equals the recorded old value. If the stage changed in the meantime, it fails with a conflict and the user must create a new proposal.

Putting the final check inside the database rather than in application code means the same rules apply regardless of which client calls it, and the check and update are atomic.

### 4.3 User-scoped database access

Each request creates a Supabase client authenticated with the _caller's_ JWT instead of using a privileged key. Row-level security therefore applies in addition to the explicit `created_by` filters in code (defence in depth).

### 4.4 A two-stage intent classifier

Commands that change a stage, such as "Move Rahul Sharma to interview", are recognised by a dedicated pattern. Otherwise a keyword rule pass decides the intent only when the keywords of exactly one intent match; if both or neither match, the LLM decides, and an unparseable LLM answer falls back to `general`. The classifier prompt contains explicit tie-break rules, for example: _a question about a company rule is `hr_policy` even if it mentions candidates_, while _asking for data about candidates is `recruitment` even if it mentions notice period as a filter_.

### 4.5 Abstention as a first-class behaviour

Abstention is handled at two layers:

- **Retrieval layer:** chunks with an embedding distance above a threshold are discarded. If none remain, the assistant returns a fixed "I could not find sufficient information…" message without calling the LLM.
- **Generation layer:** the prompt tells the model to abstain with that same sentence when the context lacks evidence. The code detects that sentence and **removes the sources**, so the interface never cites pages for an answer that says nothing was found.

### 4.6 Citations are produced by the application, not the model

The prompt forbids the model from naming files or pages. The application attaches de-duplicated `{source, page}` pairs from the retrieved chunks. This avoids fabricated citations, at the cost of citing the retrieved pages rather than the exact sentence used.

### 4.7 Atomic CSV import

Rows are cleaned, validated and de-duplicated in memory, previewed, and only written after confirmation through a single database function. A batch is therefore either fully imported or not imported at all, and each attempt is recorded in an import history.

### 4.8 A graph instead of nested conditions

The router was first a single function with nested `if/elif` blocks. I rebuilt it with LangGraph: a shared state, one node per step, and edges that decide what runs next.

- **Why:** each step can be tested on its own, and new paths (job lookup, combined search, policy retry) can be added without rewriting the route.
- **What did not change:** the graph follows fixed edges. The model does not choose tools, and writes still go through propose and approve.
- **Trade-off:** one more dependency and more files to read.

### 4.9 One retry for policy questions

If the answer is the abstention sentence, the model rewrites the question into HR wording, and retrieval runs once more. The answer prompt still receives the original question. The limit of one retry prevents loops. A retry adds model calls, so unsupported questions are now slower.

---

## 5. Implementation Details

### 5.1 CSV import pipeline

| Step        | Behaviour                                                                                                                                                                                                                                     |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| File checks | Size limit of 5 MB, required columns present, unexpected columns reported                                                                                                                                                                     |
| Cleaning    | Collapse whitespace in names; lowercase emails; strip phone formatting but keep a leading `+`; split skills on `,` and `;`; convert stage labels to `snake_case`; parse experience as a non-negative number; coerce notice period to a number |
| Validation  | Name ≥ 2 characters; email format; phone has 7 to 15 digits; experience required and non-negative; skills is a list; stage in the allowed set; notice period a non-negative whole number                                                      |
| Duplicates  | Same email repeated in the file (first kept, later rows flagged); email already exists for this user                                                                                                                                          |
| Preview     | Every row with its errors, plus a summary (total, valid, invalid, CSV duplicates, database duplicates)                                                                                                                                        |
| Commit      | Atomic insert through a database function; batch status recorded as `completed`, `completed_with_errors` or `failed`                                                                                                                          |

### 5.2 RAG pipeline

**Ingestion**

1. **Load** the PDF page by page with `pypdf` in layout mode, which keeps table rows on one line so values stay next to their row labels.
2. **Clean:** remove null bytes, collapse whitespace, and strip running headers and footers (lines that repeat on more than 40% of pages once digits are ignored).
3. **Split** with a recursive character splitter: 1000 characters with 200 overlap, keeping the start index.
4. **Embed** with `bge-m3` and **store** in Chroma. Chunk IDs are SHA-256 hashes of source, page and text, so re-ingesting the same document does not create duplicates.

**Query time**

1. Embed the question and retrieve the top 4 chunks with distance scores.
2. Drop chunks beyond the distance threshold.
3. Build a context block and prompt the model at temperature 0.
4. If the answer is the abstention sentence, clear the sources. Otherwise return the answer with de-duplicated page sources.

**Prompt design.** The system prompt separates evidence, answering, numerical accuracy, abstention, consistency and style rules. Notable additions made after reading failures:

- Handle equivalent terminology (for example _probation period_ and _introductory period_)
- Read table rows carefully and distinguish annual entitlement from maximum carry-over
- Correct false assumptions using the actual policy
- Answer the supported part of a multi-part question and say what is missing
- Short examples drawn from a _different_ fictional policy, to show the pattern without leaking facts

### 5.3 Frontend

- Protected routes with an auth context; public pages for login, registration and password reset
- Dashboard with stat cards and three charts
- Jobs and candidates tables with forms, delete confirmation modals, and a resume viewer
- A five-step import wizard: upload, job selection, preview, confirmation, history
- An assistant chat that renders intent labels, source chips, and **proposal cards with Approve/Reject** that update to _executed_ or _rejected_ in place

---

## 6. Evaluation

These results measure the RAG pipeline on its own. The policy retry (section 4.9) was added afterwards and is **not** included.

### 6.1 Method

I wrote a labelled dataset of **49 questions** about one HR policy document. Each question records its category, difficulty, expected answer, expected behaviour (answer or abstain), and the pages that should be retrieved.

| Category      | What it tests                            |
| ------------- | ---------------------------------------- |
| factual       | Direct look-ups                          |
| paraphrased   | Different wording from the document      |
| multi_fact    | Needs more than one fact or arithmetic   |
| near_miss     | Similar to a real topic but not covered  |
| false_premise | The question contains a wrong assumption |
| unsupported   | Not covered by the document at all       |

Two evaluations were run (embedding `bge-m3`, chat model `llama3.2`, top-k 4, distance threshold 0.85, 47 chunks in the index):

- **Retrieval evaluation:** page-level matching of retrieved chunks against expected pages, at k = 1 to 4.
- **Generation evaluation:** the full pipeline, scoring behaviour (answer vs abstain), source recall and precision, an overall pass, and an LLM-judged correctness score.

### 6.2 Retrieval results

40 of the 49 questions have an expected retrieval source.

| k   | Hit rate | Precision | Recall | MRR   |
| --- | -------- | --------- | ------ | ----- |
| 1   | 0.875    | 0.875     | 0.863  | 0.875 |
| 2   | 0.875    | 0.750     | 0.875  | 0.875 |
| 3   | 0.875    | 0.738     | 0.875  | 0.875 |
| 4   | 0.875    | 0.738     | 0.875  | 0.875 |

- Hit rate does not improve beyond k = 1. When the right page is found, it is ranked first, and the 5 missed questions are not recovered by retrieving more chunks. This suggests the remaining misses are an embedding or chunking problem rather than a top-k problem.
- Precision falls as k grows because additional chunks are mostly from other pages. Keeping k = 4 trades some precision for coverage of tables and sections that span chunks.
- For the 9 questions that should have _no_ retrieval, 2 still retrieved something (**22.2% retrieval false-positive rate**). The threshold gate is therefore not sufficient on its own, and the generation-stage abstention is needed as a second line of defence.

### 6.3 Generation results (49 questions, 0 failures)

| Metric                                               | Result                      |
| ---------------------------------------------------- | --------------------------- |
| Pass rate                                            | **85.7%** (42 of 49)        |
| Behaviour accuracy (answered or abstained correctly) | **89.8%** (44 of 49)        |
| False abstention rate (should answer, abstained)     | 11.4% (4 of 35 answerable)  |
| False answer rate (should abstain, answered)         | 7.1% (1 of 14 unanswerable) |
| Average source recall                                | 88.6%                       |
| Average source precision                             | 74.3%                       |
| LLM-judged correct (answerable questions)            | 82.9% (29 of 35)            |

| Category      | Pass rate |
| ------------- | --------- |
| unsupported   | 100%      |
| factual       | 96%       |
| near_miss     | 80%       |
| paraphrased   | 50%       |
| multi_fact    | 50%       |
| false_premise | **0%**    |

| Difficulty | Pass rate |
| ---------- | --------- |
| easy       | 100%      |
| medium     | 71.4%     |
| hard       | 75%       |

### 6.4 Analysis

**What works well.** Direct factual questions (96%) and clearly unsupported questions (100%) are handled reliably, so the assistant's most important property, not inventing policy, is in good shape. The overall false-answer rate is low at 7.1%.

**Where it fails**

1. **False-premise questions (0%).** Questions such as "Why do staff get 30 days?" when the policy says 25 require the model to contradict the user. A small local model tends to either go along with the premise or abstain. I added a prompt rule and examples for this, but the measured result shows it is not solved.
2. **Paraphrased questions (50%).** These fail mainly through _retrieval_: the question's wording sits further from the document's wording in embedding space, so the correct page may be missed or pushed outside the threshold. They also contribute to false abstentions.
3. **Multi-fact questions (50%).** These need several chunks and some arithmetic. With top-k 4, a 4096-token context and a small local model, completeness and calculation errors are expected.
4. **Source precision (74%)** is lower than recall (89%) because several retrieved pages are cited even when the answer used one of them.

**Interpretation of the threshold.** The retrieval threshold controls a direct trade-off: a tighter value reduces false answers on unsupported questions but increases false abstentions on paraphrased ones. I made the threshold configurable and wrote a threshold sweep script so it can be re-tuned whenever chunking or embeddings change. The code's default of 1.0 differs from the 0.85 used in the evaluation, which is easy to miss and should be unified.

### 6.5 Caveats

- The dataset covers a single document and is small (49 questions), so differences of one or two questions move percentages noticeably.
- The LLM judge is the same model that generates the answers, so it can share the generator's blind spots. I treat the judged score as a signal to spot-check, not as ground truth.
- Retrieval is evaluated at page level, which is coarser than chunk level.
- I did not evaluate the live-data parser or the action parser at scale; they are covered only by automated tests with a fake model and manual checks.
- The effect of the policy retry is unmeasured. In a manual check, "What is the notice period policy?" failed before it was added and succeeded afterwards.

---

## 7. Testing

- **Automated tests** (`backend/tests`) for graph routing, stage commands, job lookup, duplicate names, combined search and the policy retry. Ollama and Supabase are replaced by fakes.
- **Manual check scripts** for the parsers, services, loader, splitter, embeddings, Chroma store and RAG pipeline; some require Ollama and a policy PDF.
- **Evaluation scripts** described in section 6.

The main gap is automated testing of the _permission and approval_ behaviour against a real database, which is the part of the system where a bug would matter most. Manual testing also found errors that the fake-model tests could not: the local model sent the text `None` as a skill, and read a candidate search as a stage change.

---

## 8. Limitations

| Area         | Limitation                                                                                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Assistant    | A fixed graph with a set list of queries, not a tool-calling agent. A small local model can misread some wordings, including mistaking a search for a stage change |
| Live data    | Only the combined candidate search returns a readable, labelled reply                                                                                              |
| Actions      | Only candidate stage changes. Candidates that share both name and email cannot be told apart                                                                       |
| Conversation | Single turn, no memory, no streaming                                                                                                                               |
| Documents    | Policy PDFs are ingested by script, not through the UI. Only PDFs are supported                                                                                    |
| Models       | Requires local Ollama models; small local models limit multi-step reasoning. No hosted provider is implemented                                                     |
| Import       | A non-numeric notice period is silently converted to empty instead of being flagged                                                                                |
| Operations   | Schema and database functions are not committed to the repository. API base URL is hard-coded. Few automated tests. No logging of prompts, latency or token use    |

---

## 9. Lessons Learned

1. **Constrain the model; do not trust it.** Validating structured output against an allow-list removed whole classes of failure compared with letting the model produce free-form queries.
2. **Evaluation changes behaviour.** Writing the evaluation set exposed failures (false premises, paraphrases) that casual testing never showed, and it gave me a way to tell whether a prompt change helped or hurt.
3. **Retrieval is half of RAG.** Several "model mistakes" were really retrieval misses. PDF layout handling (table rows, repeated headers) mattered as much as prompt wording.
4. **Abstention needs two layers.** A distance threshold alone still let 2 of 9 unsupported questions through, so generation-time abstention and source clearing were both necessary.
5. **Put invariants in the database.** Doing the final approval check inside a database function made the "no change without approval" guarantee independent of any one client.
6. **Test with the real model too.** Fake-model tests proved the routing logic, but only real use showed how the local model misreads questions. Validating and cleaning its output in code was the fix.
7. **Be honest about metrics.** A single-document, self-judged evaluation is useful for engineering decisions but should not be presented as a general accuracy claim.

---

## 10. Future Work

**Priority 1: make it reproducible and trustworthy**

- Commit the schema, row-level-security policies and database functions
- Extend the tests to permissions, the approval flow and the parsers; add CI
- Unify the retrieval threshold default with the evaluated value

**Priority 2: improve the assistant**

- Add conversation memory and response streaming
- Consider a tool-calling loop while keeping propose-and-approve for writes
- Give all live-data answers a readable summary and source label

**Priority 3: improve retrieval and evaluation**

- Measure the policy retry, and try hybrid (keyword and vector) retrieval for paraphrased questions
- A larger, multi-document evaluation set, chunk-level retrieval metrics, and a judge model different from the generator
- A dedicated false-premise handling step (detect numbers or claims in the question and check them against retrieved text)

**Priority 4: product features**

- In-app policy document upload and management
- Hosted LLM provider option
- More actions (job status, notes, interview scheduling) with per-action approval rules
- Tracing for prompts, latency, token use and failures

---

## 11. Conclusion

HirePilot meets its core goals: a working recruitment CRUD application, a careful CSV import, and an assistant that grounds its answers, cites policy pages, abstains when unsure, and cannot modify data without approval. The evaluation shows the assistant is dependable on direct questions (96% factual, 100% unsupported) and measurably weak on false premises, paraphrases and multi-fact questions, which gives a concrete, evidence-based list of what to improve next. The most valuable outcome of the project was not the chatbot itself but the habit of constraining model behaviour, measuring it, and putting safety guarantees in the layers that can enforce them.
