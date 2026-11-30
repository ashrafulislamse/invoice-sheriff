# Invoice Sheriff

**Autonomous AI invoice verification for finance teams.**

Upload a vendor invoice PDF and an AI agent takes over: it extracts the data,
matches every line item against the purchase order, auto-approves clean
matches, routes anything questionable to a human approval queue, and records
the full chain in a tamper-evident audit log. The model proposes; a
deterministic matching engine decides — an invoice with discrepancies can
never be auto-approved.

## Live demo

| | |
| --- | --- |
| **App** | [invoice-sheriff-web.ashrafulislamse.workers.dev](https://invoice-sheriff-web.ashrafulislamse.workers.dev) |
| **API health** | [invoice-sheriff-api.ashrafulislamse.workers.dev/api/health](https://invoice-sheriff-api.ashrafulislamse.workers.dev/api/health) |
| **Sign in** | `ashraful.islam@invoicesheriff.io` / `Sheriff2026!` |
| **Or** | **Continue as Demo User** — one click, no credentials |

## How it works

```
PDF upload → R2 storage → Fireworks AI extraction → PO matching engine
           → AI agent verdict → auto-approve | route for review → audit log
```

1. **Upload** — the PDF lands in R2 and the processing pipeline starts.
2. **Extract** — a Fireworks GLM agent reads the document and returns
   structured JSON: vendor, tax ID, PO reference, line items, totals.
3. **Match** — a deterministic engine compares every line against the purchase
   order in D1: unit price, quantity, totals, PO existence.
4. **Decide** — the agent reviews the evidence and writes a plain-language
   verdict, but the engine's discrepancy flags bind the outcome. Clean
   invoices are approved automatically; anything else is routed to a human.
5. **Audit** — every step is recorded with actor, status and timestamp.

Resilience is designed in: extraction degrades from the Fireworks model to a
pypdf heuristic parser to a demo map, and a terminal-state guardrail
guarantees an invoice never hangs in "processing". A genuinely corrupt PDF
fails visibly with a one-click retry.

## Demo it end-to-end

Eight sample invoices in [`public/samples/`](./public/samples) cover every
feature. Upload them from the app's Upload page (one click each) — results
come from real extraction and matching, never hardcoded:

| Sample | Journey |
| --- | --- |
| `invoice_INV1022.pdf` | Perfect match — auto-approved with no human touch |
| `invoice_INV1023.pdf` | Price mismatch — routed to approval |
| `invoice_INV1026.pdf` | Quantity mismatch — 4 units invoiced against a 6-unit PO |
| `invoice_INV1027.pdf` | Partial match — one line OK, one line overcharged |
| `invoice_INV1028.pdf` | Three-line perfect match — auto-approved |
| `invoice_INV1029.pdf` | Total mismatch — lines match, invoice total is off |
| `invoice_INV1047.pdf` | Missing purchase order — flagged for manual review |
| `invoice_INV1053.pdf` | Corrupt PDF — `PROC-500` processing error with retry |

Other things to try: approve / request changes / reject from the approval
queue, live agent progress on the processing screen, the audit log, user
management, integrations toggles, and notification read state.

## Tech stack

Everything runs on Cloudflare Workers (paid plan).

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS — on Workers via OpenNext |
| API | FastAPI on a Python Worker (Pyodide) |
| AI | **Fireworks AI — GLM 5.3 Flash** (OpenAI-compatible tool-calling loop, 4 tools) |
| Database | Cloudflare **D1** (SQLite) |
| Files | Cloudflare **R2** |

The agent loop is an explicit OpenAI-style tool-calling conversation — the
model calls `extract_invoice_data`, `find_purchase_order`,
`match_and_verify` and `record_decision`; the financial decision itself stays
deterministic. Model and endpoint are configured in
[`worker/wrangler.jsonc`](./worker/wrangler.jsonc); any OpenAI-compatible
serverless model on Fireworks works.

A legacy Cloud Run build (ADK + Gemini + Firestore) is kept under
[`backend/`](./backend).

## Verify the live API

A 33-check end-to-end smoke suite exercises health, auth, seeded data, four
upload journeys, approvals, audit trail, retry and sessions:

```bash
bash scripts/smoke-test.sh https://invoice-sheriff-api.ashrafulislamse.workers.dev
```

Latest run against the live API: **32 passed, 1 failed** — the single failure
is the duplicate-signup check (the test account already exists on the
long-lived demo database, which the API correctly rejects).

## Run locally

```bash
# 1. API worker (http://localhost:8787)
cd worker
uv sync
uv run pywrangler dev

# 2. Frontend (http://localhost:3000)
cd ..
echo "NEXT_PUBLIC_API_URL=http://localhost:8787" > .env.local
npm install && npm run dev
```

Without a Fireworks key the API still boots: extraction runs through the
pypdf heuristic and the agent runs the deterministic scripted sequence, so
the whole product is testable offline.

## Deploy to Cloudflare

```bash
# frontend
echo "NEXT_PUBLIC_API_URL=https://invoice-sheriff-api.<subdomain>.workers.dev" > .env.local
npm run deploy:worker

# api (Windows: worker/deploy.cmd — mirrors to C: and runs pywrangler there)
cd worker && uv run pywrangler deploy

# AI model key (billed on your Fireworks account, not Cloudflare)
npx wrangler secret put FIREWORKS_API_KEY
```

## Author

**Ashraful Islam** — [ashraful.islam@invoicesheriff.io](mailto:ashraful.islam@invoicesheriff.io)

## Documentation

- [docs/architecture.md](./docs/architecture.md) — system architecture and request flow
- [docs/HANDOFF.md](./docs/HANDOFF.md) — operations handoff (secrets, deploy details)
- [worker/README.md](./worker/README.md) — Python Worker internals and deploy notes
