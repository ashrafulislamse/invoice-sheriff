# Invoice Sheriff API

FastAPI backend that turns the Invoice Sheriff frontend from a mock demo into a
real application: real PDF uploads, a **Google ADK agent** powered by **Gemini**
for extraction and verification, deterministic PO matching, an approval workflow
with audit trail, and **Google Cloud Firestore + Cloud Storage** in production.

Built for the **All Things Agentic Hackathon** (Google Cloud + Gemini + agent
frameworks).

## Stack

| Layer | Choice |
| --- | --- |
| API | Python 3.12, FastAPI, uvicorn |
| Agent framework | **Google ADK** (`google-adk`) — `LlmAgent` with 4 function tools |
| Model | **Gemini** via `google-genai` (default `gemini-3.5-flash`, PDF → JSON multimodal) |
| Production datastore | **Firestore (Native mode)** |
| Production file storage | **Cloud Storage** (one bucket, `invoices/{id}/{name}`) |
| Local datastore / storage | in-memory dicts / `backend/uploads/` |
| Auth | bcrypt password hashing + opaque bearer tokens (server-side sessions) |
| Deployment | **Cloud Run** (source deploy via `deploy.sh`) |

## Quick start (local, zero config)

```bash
cd backend
python -m venv .venv
. .venv/Scripts/activate     # Windows Git Bash; use source .venv/bin/activate on macOS/Linux
pip install -r requirements.txt
uvicorn main:app --reload --port 8080
```

Open http://localhost:8080/api/health — you should see:

```json
{"status":"ok","service":"invoice-sheriff-api","mode":{"firestore":false,"gemini":false,"adk":true,...}}
```

With no `GCP_PROJECT` and no `GEMINI_API_KEY` set, the API runs fully offline:
in-memory store, and the verification pipeline uses the deterministic scripted
sequence (the same tools the ADK agent calls, run directly). Results are still
**real** — invoice data is parsed out of the actual PDF bytes by the pypdf
heuristic parser and matched against seeded PO records.

### Point the frontend at it

From the repo root:

```bash
echo "NEXT_PUBLIC_API_URL=http://localhost:8080" > .env.local
npm run dev
```

The frontend auto-detects the backend (`src/lib/api.ts` → `apiEnabled`) and
switches every service to real API calls. With no `NEXT_PUBLIC_API_URL` set, the
frontend stays in pure mock mode.

### Enable the Gemini agent locally (optional)

```bash
export GEMINI_API_KEY=AIza...        # from Google AI Studio
uvicorn main:app --reload --port 8080
```

`/api/health` now reports `gemini: true, agentActive: true`, and uploads run
through the full ADK `Runner` loop with Gemini doing the PDF extraction.
Extraction has a three-level fallback chain, so the API never hard-fails
because of the model:

1. **Gemini** — multimodal PDF input, JSON response schema
2. **pypdf heuristic** — regex parser over the extracted text
3. **Filename demo-map** — keeps the bundled demo journeys alive fully offline

## Environment variables

See [.env.example](./.env.example). Everything has a working default; the two
that change behaviour most:

| Variable | Effect |
| --- | --- |
| `GCP_PROJECT` / `USE_FIRESTORE` | set → Firestore instead of in-memory dicts |
| `GEMINI_API_KEY` (or `USE_VERTEX_AI=true`) | set → ADK agent + Gemini extraction instead of scripted sequence |

## Deploy to Cloud Run

One command, from `backend/`:

```bash
gcloud auth login
export PROJECT_ID=my-gcp-project
export GEMINI_API_KEY=AIza...        # optional; falls back to scripted pipeline without it
bash deploy.sh
```

The script enables the required APIs, creates the Firestore database and the
GCS bucket, deploys with `--source .` and prints the service URL. Then:

```bash
echo "NEXT_PUBLIC_API_URL=https://invoice-sheriff-api-....run.app" > .env.local   # repo root
```

Before deploying (and after pasting your key into `backend/.env`), check
readiness with a real Gemini call and gcloud/billing verification:

```bash
python verify_setup.py    # from backend/ — exits 0 when everything is ready
```

On Cloud Run the app automatically uses Firestore + GCS (the runtime project is
detected) — set `USE_FIRESTORE=true` explicitly only outside Cloud Run.

## Architecture

```
Next.js frontend (Cloud Run / local)
        │  REST + Bearer token  (NEXT_PUBLIC_API_URL)
        ▼
FastAPI (main.py)  ── upload: multipart PDF, 10 MB cap ──► Cloud Storage / ./uploads
        │  background task per invoice
        ▼
pipeline.py
        ├── google-adk LlmAgent "invoice_sheriff" (gemini-3.5-flash)
        │     tools: extract_invoice_data → find_purchase_order
        │            → match_and_verify → record_decision
        │     (fallback: scripted_verification runs the same tools directly)
        ▼
matching.py — deterministic engine (authoritative)
        │     line-item match by item code, price/qty/total checks,
        │     confidence score, routing decision
        ▼
Firestore / in-memory store — invoices, POs, audit events, notifications, users
```

Key design points:

- **The agent proposes, the engine decides.** The ADK agent orchestrates the
  workflow, but `record_decision` is overridden by the deterministic matching
  result — an agent can never auto-approve an invoice with discrepancies. This
  is the guardrail that makes autonomous approval safe to demo.
- **No invoice can hang.** `pipeline.py` wraps the agent run in
  `asyncio.wait_for` and a final `ensure_terminal` step completes the invoice
  from the match result (or fails with `PROC-502`) even if the model call dies.
- **Audit first.** Every state change writes an audit event; the frontend's
  optimistic events are POSTed with the same id so nothing is duplicated.

## Endpoints (summary)

Full surface lives in `main.py`; highlights:

- `GET /api/health` — mode report (firestore/gemini/adk flags)
- `POST /api/auth/signin|signup|demo|signout`, `POST /api/auth/reset`
- `GET /api/invoices`, `GET /api/invoices/{id}/state`, `POST /api/invoices/{id}/upload`
- `POST /api/invoices/{id}/retry`, `POST /api/invoices/{id}/advance` (poll)
- `POST /api/approvals/{id}/approve|reject|request-changes`
- `GET /api/audit-events`, `GET /api/notifications`, `GET /api/bootstrap`
- settings, preferences, users, teams, integrations

All protected routes return `401` without a valid Bearer token.

## Demo journeys (all real data)

Seeded on first boot (idempotent). Sample PDFs live in `public/samples/` of the
frontend; the upload page has one-click buttons for each.

| Sample file | Journey | Why it happens |
| --- | --- | --- |
| `invoice_INV1022.pdf` | Perfect match → auto-approved | every line matches PO-5002, confidence ≥ 85 |
| `invoice_INV1023.pdf` | Price mismatch → routed for approval | laptop unit price RM 3,500 vs PO RM 3,000 |
| `invoice_INV1047.pdf` | Missing PO → manual review | references PO-5099, which doesn't exist |
| `invoice_INV1053.pdf` | Processing error → retry flow | genuinely corrupt PDF bytes |

Seeded demo account: `ashraful.islam@invoicesheriff.io` / `Sheriff2026!`
(real bcrypt hash; "Continue as Demo" creates a real backend session).

## Layout

```
backend/
├── main.py            # FastAPI app, all routes
├── app/
│   ├── config.py       # env-driven settings
│   ├── data.py         # MemoryStore / FirestoreStore
│   ├── storage.py      # GCS or local PDF storage
│   ├── pipeline.py     # per-invoice verification pipeline
│   ├── seed.py         # idempotent seed + demo account
│   ├── seed_data.json  # 24 invoices, POs, audit history (from frontend mock data)
│   └── agent/
│       ├── sheriff_agent.py  # ADK LlmAgent + Runner + scripted fallback
│       ├── tools.py          # the 4 function tools + audit/notification mirroring
│       ├── extraction.py     # Gemini → pypdf → demo-map fallback chain
│       └── matching.py       # deterministic PO matching engine
├── Dockerfile         # python:3.12-slim, uvicorn on $PORT (Cloud Run)
├── deploy.sh          # one-shot GCP deployment
└── .env.example
```
