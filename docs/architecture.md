# Invoice Sheriff — Architecture

One platform, entirely on Cloudflare. The frontend is a Next.js 16 app served
through OpenNext on Workers; the backend is a FastAPI application running as a
Python Worker; state lives in D1, invoice PDFs in R2, and the AI agent calls
Fireworks directly over its OpenAI-compatible API.

```mermaid
flowchart LR
    subgraph browser["Browser"]
        ui["Next.js 16 frontend"]
    end

    subgraph workers["Cloudflare Workers"]
        web["invoice-sheriff-web<br/>OpenNext asset + SSR worker"]
        api["invoice-sheriff-api<br/>FastAPI Python Worker"]
        pipeline["pipeline.py<br/>agent loop + scripted fallback<br/>+ terminal-state guardrail"]
        engine["Deterministic matching engine<br/>authoritative: the agent cannot<br/>approve a mismatched invoice"]
    end

    subgraph data["Cloudflare storage"]
        d1[("D1<br/>invoices, POs, approvals,<br/>audit events, sessions")]
        r2[("R2<br/>invoice PDFs")]
    end

    fw["Fireworks AI<br/>GLM 5.3 Flash<br/>function-calling agent"]

    ui -->|"HTTPS /api/*"| api
    web -.->|"serves"| ui
    api -->|"background task"| pipeline
    pipeline --> engine
    pipeline -->|"extract → find PO<br/>→ match → decide"| fw
    pipeline --> d1
    api --> r2
    fw -.->|"unavailable / no key:<br/>pypdf heuristic fallback"| pipeline
```

## Request flow (invoice upload)

1. **Upload** — the frontend posts the PDF to `POST /api/invoices/upload`.
   The API stores the bytes in R2, creates the invoice record in D1 with
   status `processing`, and schedules the pipeline as a background task.
2. **Agent** — `pipeline.py` runs the verification agent under
   `asyncio.wait_for`. The agent is an explicit OpenAI-style function-calling
   loop over Fireworks GLM 5.3 Flash; the frontend's processing page polls
   `GET /api/invoices/{id}/state` for live step progress.
3. **Tools** — the model must call, in order: `extract_invoice_data`,
   `find_purchase_order`, `match_and_verify`, `record_decision`. Tool results
   go back as `role:"tool"` messages; the loop is bounded at 8 turns.
4. **Extraction** — `extract_invoice_data` reads the PDF's text layer with
   pypdf and asks the model for strict JSON (with a retry without JSON mode if
   the endpoint rejects it). Fallback chain: Fireworks → pypdf regex heuristic
   → filename demo-map. The chain means the pipeline works with no API key,
   and never hard-fails because of the model.
5. **Matching** — `find_purchase_order` loads the PO from D1 and
   `match_and_verify` compares every line item (price, quantity, presence).
   The engine result is authoritative: `record_decision` silently downgrades
   an `auto_approve` to `route_for_approval` when discrepancies exist.
6. **Guardrail** — `ensure_terminal` guarantees every invoice reaches a
   terminal state (`completed`, `mismatch`, `missing_po`,
   `pending_approval`, `processing_error`) even when the agent fails or
   times out.

## Why the decision is deterministic

The LLM orchestrates; it does not decide. Confidence scores, discrepancy
detection and approval routing come from `matching.py`, a pure-Python engine.
The agent's value is driving the workflow, writing the audit summary and
reasoning over messy extractions — while an invoice with a price mismatch can
never be auto-approved, regardless of what the model outputs.

## Collection model

D1 keeps JSON documents keyed by `(collection, id)`, mirroring the document
model of the original Cloud Run build: collections for invoices, purchase
orders, audit events, notifications, users, teams, integrations, sessions and
small app-state docs (settings, counters). First request seeds the demo data
(24 invoices, POs, users, the four demo journeys).
