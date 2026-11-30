# Invoice Sheriff API — Cloudflare Worker

FastAPI backend running as a **Python Worker** (the Cloud Run build's port).

| Cloud Run piece | Cloudflare replacement |
| --- | --- |
| Firestore | **D1** — binding `DB` (`documents` table, JSON per row) |
| Cloud Storage | **R2** — binding `BUCKET` (`invoice-sheriff-uploads`) |
| Vertex AI / Gemini SDK | **Workers AI** — binding `AI` (`google/gemini-3.7-flash`) |
| Google ADK `LlmAgent` | Gemini function-calling loop (same instruction + 4 tools) |
| bcrypt | PBKDF2-SHA256 (stdlib — bcrypt is a native extension, Pyodide can't load it) |

Google ADK / google-genai / google-cloud-* cannot run on Workers (native deps),
so the data layer and agent speak to Cloudflare services directly through
bindings. Everything else (routes, matching engine, pipeline, demo journeys)
is behavior-identical to the Cloud Run build.

## Deploy

**Live URL:** https://invoice-sheriff-api.ashrafulislamse.workers.dev
(frontend: https://invoice-sheriff-web.ashrafulislamse.workers.dev)

One-time prerequisites: [Node.js](https://nodejs.org) and `npm install -g wrangler`,
then `wrangler login`.

### Windows: deploy from a C: copy

`pywrangler sync` is broken on Windows outside the C: drive: `uv venv` writes a
mangled `home` path into the pyodide venv's `pyvenv.cfg`
(drive letter spliced in as a path segment), so `uv pip install` can't inspect
the interpreter. A junction doesn't help (pywrangler canonicalizes paths), so
deploys run from a mirror of this folder on C:. A helper script does the
mirror + deploy in one step:

```bat
:: from worker/ — mirrors to C:\Users\ashra\invoice-sheriff-worker and deploys
deploy.cmd          (pass --dry-run to only build + validate)
```

If C:\Users\ashra\invoice-sheriff-worker doesn't exist yet, create it with:

```bash
robocopy "E:\Interview-Showcase\invoice-agent-api\worker" "C:\Users\ashra\invoice-sheriff-worker" /MIR /XD .venv .venv-workers python_modules __pycache__ .uv-cache .uv-python .wrangler
```

The first `pywrangler sync` on C: may still fail with the interpreter error —
repair the pyodide venv once and re-run (it resumes where it stopped):

```bash
cd C:\Users\ashra\invoice-sheriff-worker
uv run pywrangler sync                                   # fails at inspect
# fix the mangled home path in the pyodide venv:
cat > .venv-workers/pyodide-venv/pyvenv.cfg <<'EOF'
home = C:\Users\ashra\AppData\Roaming\uv\python\pyodide-3.14.2-emscripten-wasm32-musl
implementation = CPython
uv = 0.13.10
version_info = 3.14.2
include-system-site-packages = false
EOF
# give the venv a launchable interpreter (uv trampoline embeds the broken path):
cp C:/Users/ashra/AppData/Roaming/uv/python/pyodide-3.14.2-emscripten-wasm32-musl/{python.exe,python.bat,python_cli_entry.mjs,pyodide.mjs,pyodide.asm.mjs,pyodide.asm.wasm,pyodide-lock.json,python_stdlib.zip} .venv-workers/pyodide-venv/Scripts/
uv run pywrangler sync                                   # now succeeds
```

### Standard flow (macOS/Linux, or from the C: mirror on Windows)

```bash
cd worker   # or C:\Users\ashra\invoice-sheriff-worker on Windows

# 1. Create the D1 database, then copy its id into wrangler.jsonc
wrangler d1 create invoice-sheriff-db
#   -> put "database_id" in wrangler.jsonc

# 2. Create the tables
wrangler d1 execute invoice-sheriff-db --remote --file=schema.sql

# 3. Create the R2 bucket (add --location=apac to pin the region)
wrangler r2 bucket create invoice-sheriff-uploads

# 4. Deploy
uv run pywrangler deploy     # or: wrangler deploy
```

To reset the demo data (fresh backend for the smoke suite):

```bash
wrangler d1 execute invoice-sheriff-db --remote --command "DELETE FROM documents"
curl -s https://<worker-url>/api/health   # first request re-seeds
```

Then run the suite: `bash scripts/smoke-test.sh https://<worker-url>` —
33 checks, all passing as of this deploy.

The seed runs automatically on the first request (demo account + the four demo
invoice journeys). Verify with:

```bash
curl https://invoice-sheriff-api.<your-subdomain>.workers.dev/api/health
# -> {"status":"ok","mode":{"d1":true,"gemini":true,"agentActive":true,...}}
```

## Local dev

```bash
uv run pywrangler dev
```

`wrangler dev` serves local D1/R2/Workflows bindings, so the full pipeline
works offline. The AI binding runs against real Workers AI in local dev too
(prompted login on first call).

## Configuration

All vars live in `wrangler.jsonc` → `vars` and can be overridden with secrets:

| Var | Default | Purpose |
| --- | --- | --- |
| `GEMINI_MODEL` | `google/gemini-3.7-flash` | Workers AI model for extraction + agent |
| `AGENT_MODE` | `agent` | `agent` = Gemini function-calling loop, `scripted` = deterministic tools |
| `PHASE_DELAY_SECONDS` | `1.3` | Pacing of the live processing timeline |
| `CONFIDENCE_THRESHOLD` | `85` | Below this, invoices route to human review |
| `AGENT_TIMEOUT_SECONDS` | `150` | Hard timeout for one agent run |
| `DEMO_EMAIL` / `DEMO_PASSWORD` / `DEMO_USER_NAME` | (demo defaults) | Seeded demo account |
| `GOOGLE_CLIENT_ID` | empty | Enables Google Sign-In when set |

## Notes

- Extraction resolution order is unchanged: Gemini → pypdf heuristic → demo-map.
  If the AI binding can't take inline PDFs, the heuristic parser still handles
  every demo invoice (they are text-based PDFs).
- Sessions are stored in D1 like before; the demo credentials are seeded with
  PBKDF2 hashes on first boot.
- The frontend must be built with `NEXT_PUBLIC_API_URL` pointing at this
  Worker's URL — see the root README.
