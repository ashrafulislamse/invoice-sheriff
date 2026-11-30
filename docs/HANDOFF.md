# Invoice Sheriff — Team Handoff

Invoice Sheriff is an agentic invoice-verification app for the All Things Agentic
Hackathon (deadline Aug 31, 2026, 5:00 PM PT). This zip has the full working code
including env files.

## Live deployment (already running — Cloudflare)

| What | URL |
|---|---|
| Frontend (Next.js 16 on Workers/OpenNext) | https://invoice-sheriff-web.ashrafulislamse.workers.dev |
| Backend API (FastAPI Python Worker + Fireworks GLM agent) | https://invoice-sheriff-api.ashrafulislamse.workers.dev |
| Health check | https://invoice-sheriff-api.ashrafulislamse.workers.dev/api/health |

- Cloudflare account: zingswiftofficial@gmail.com ("Founder@nexauro.io's Account"), Workers Paid
- Sign in with: `ashraful.islam@invoicesheriff.io` / `Sheriff2026!` (or "Continue as Demo User")
- Backend uses **Fireworks AI** (`accounts/fireworks/models/glm-5p3-flash`) called directly via its
  OpenAI-compatible API — billed on the account's own Fireworks API key. Set it with
  `npx wrangler secret put FIREWORKS_API_KEY` in `worker/` (or the mirrored `C:\Users\ashra\invoice-sheriff-worker`)
  and redeploy. Without the key, `agentActive` reports false and the pipeline runs the deterministic
  scripted fallback (pypdf heuristic extraction) — the demo still fully works.
- Uploaded PDFs are stored in R2 bucket `invoice-sheriff-uploads`; data lives in D1 database
  `invoice-sheriff-db`. Smoke suite: `bash scripts/smoke-test.sh <api-url>` (33/33 passing).
- Deploy docs: [worker/README.md](../worker/README.md) (Windows: use `worker/deploy.cmd`).

## ⚠️ Secrets warning

`backend/.env` contains a **real Gemini API key** and the demo credentials (legacy Cloud Run build —
the live Worker no longer uses it).
`.env.local` contains the public API URL. Do **NOT** commit these to GitHub or
attach them anywhere public — if the repo goes public, rotate the key first.

## Run locally

Frontend (repo root):
```bash
npm ci
npm run dev          # http://localhost:3000 (already reads .env.local)
```

Backend:
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8080
```
(backend/.env is included and git-ignored; with no GCP creds locally it falls back
to in-memory store + Gemini API key mode.)

## Deploy (Cloudflare)

Backend (Windows — mirrors `worker/` to `C:\Users\ashra\invoice-sheriff-worker` and deploys):
```bat
cd worker
deploy.cmd
```

Frontend:
```bash
echo "NEXT_PUBLIC_API_URL=https://invoice-sheriff-api.ashrafulislamse.workers.dev" > .env.local
npm run deploy:worker
```

Deploy docs + one-time resource setup (D1/R2): [worker/README.md](../worker/README.md).

<details>
<summary>Legacy: deploy to GCP (needs Owner/Editor on invoice-sheriff-2026)</summary>

Backend:
```bash
cd backend
export PROJECT_ID=invoice-sheriff-2026
bash deploy.sh
```

Frontend:
```bash
gcloud run deploy invoice-sheriff-web --source=. \
  --region=asia-southeast1 --project=invoice-sheriff-2026 \
  --allow-unauthenticated --quiet --memory=512Mi --min-instances=0 --max-instances=2
```

</details>

## Remaining work / how to finish

1. **Google Sign-In (code is done, needs an OAuth client ID):**
   - Console → APIs & Services → Credentials → Create OAuth client ID → Web application
     (project `invoice-sheriff-2026`). Authorized JS origins:
     `https://invoice-sheriff-web.ashrafulislamse.workers.dev` and `http://localhost:3000`.
   - Worker: add `GOOGLE_CLIENT_ID` to `worker/wrangler.jsonc` vars (or a secret) and redeploy.
   - Frontend: add `NEXT_PUBLIC_GOOGLE_CLIENT_ID=<id>` to `.env.local` and redeploy.
   - The button is hidden until both are set — that's intentional.
2. **Record the ~4-min demo video** — timeline and talking points are in SUBMISSION.md.
3. **Devpost submission** — draft copy/ideas at the end of SUBMISSION.md.
4. Optional polish: real PDF download endpoint (PDFs are already in GCS; a signed-URL
   endpoint is ~20 lines), push to GitHub (without env files).

## Verify everything works

```bash
bash scripts/smoke-test.sh https://invoice-sheriff-api-ormswh3idq-as.a.run.app
```
Expected: 32–33 PASS. The only possible "FAIL" is `signup creates account` — that
means the test account already exists in Firestore (duplicate rejected = correct).

Smoke-test scripts (curl) and bodyless POSTs need `-d ''` — Cloud Run rejects
POSTs without a body (411).
