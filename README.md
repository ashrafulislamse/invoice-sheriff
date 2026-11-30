# Invoice Sheriff

Autonomous AI invoice-verification platform for finance teams. Upload a vendor
invoice PDF and an agent extracts the data, matches every line item against the
purchase order, auto-approves clean matches, routes anything questionable to a
human approval queue, and records the full chain in a tamper-evident audit log.

**Live demo:** https://invoice-sheriff-web.ashrafulislamse.workers.dev
**API health:** https://invoice-sheriff-api.ashrafulislamse.workers.dev/api/health

Demo sign-in: `jahid.hasan@invoicesheriff.io` / `Sheriff2026!` — or use
**Continue as Demo User**.

## How it works

1. **Upload** — a real invoice PDF lands in R2 and the pipeline starts.
2. **Extract** — a Fireworks GLM 5.3 Flash agent reads the PDF's text layer and
   returns structured JSON: vendor, PO reference, line items, totals,
   confidence.
3. **Match** — every line item is compared against the purchase order in D1 by
   a deterministic matching engine (price, quantity, missing PO).
4. **Decide** — the agent proposes; the engine decides. An invoice with
   discrepancies can never be auto-approved — it is routed for human review.
5. **Audit** — every step lands in the audit trail with actor, status and
   timestamps.

Resilience is built in: extraction falls back from the Fireworks model to a
pypdf heuristic parser to a demo map, and a terminal-state guardrail guarantees
an invoice never hangs in "processing". Genuinely corrupt PDFs fail visibly
with a one-click retry.

## Tech stack

Everything runs on Cloudflare on a Workers Paid plan.

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS — on Workers via OpenNext |
| API | FastAPI on a Python Worker (Pyodide) |
| AI agent | **Fireworks AI — GLM 5.3 Flash** (OpenAI-compatible function-calling loop, 4 tools) |
| Database | Cloudflare **D1** (SQLite) |
| File storage | Cloudflare **R2** |

The agent loop is a explicit OpenAI-style tool-calling conversation — the model
calls `extract_invoice_data`, `find_purchase_order`, `match_and_verify` and
`record_decision`; the financial decision itself stays deterministic. The
repository also keeps a legacy Cloud Run build (ADK + Gemini + Firestore) under
[`backend/`](./backend).

## Verify the live API

The repo ships a 33-check end-to-end smoke suite that exercises health, auth,
seeded data, all four demo upload journeys (perfect match, price mismatch,
missing PO, corrupt PDF), approvals, audit trail, retry and sessions:

```bash
bash scripts/smoke-test.sh https://invoice-sheriff-api.ashrafulislamse.workers.dev
```

Latest run against the live API: **32 passed, 1 failed** — the single failure
is the duplicate-signup check (the test account already exists on the long-lived
demo database, which the API correctly rejects).

Four demo PDFs live in [`public/samples/`](./public/samples); uploading them
always produces the same journeys from real extracted data, never hardcoded
results:

| Sample | Outcome |
| --- | --- |
| `invoice_INV1022.pdf` | Perfect match — auto-approved |
| `invoice_INV1023.pdf` | Price discrepancy — routed to approval |
| `invoice_INV1047.pdf` | Missing purchase order — routed to approval |
| `invoice_INV1053.pdf` | Corrupt PDF — `PROC-500` processing error with retry |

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
pypdf heuristic and the agent runs the deterministic scripted sequence, so the
whole product is testable offline.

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

Model and endpoint are configured in [`worker/wrangler.jsonc`](./worker/wrangler.jsonc)
(`FIREWORKS_MODEL`, `FIREWORKS_BASE_URL`); any OpenAI-compatible chat model on
Fireworks serverless works.

## Documentation

- [docs/architecture.md](./docs/architecture.md) — system architecture and request flow
- [docs/HANDOFF.md](./docs/HANDOFF.md) — operations handoff (secrets, deploy details)
- [worker/README.md](./worker/README.md) — Python Worker internals and deploy notes
