"""Invoice Sheriff backend — application configuration (all env-driven)."""

from __future__ import annotations

import os
from pathlib import Path

# Local development: load backend/.env (git-ignored) so keys can be pasted
# there without exporting shell variables. Real environment variables win.
_env_file = Path(__file__).resolve().parent.parent / ".env"
if _env_file.exists():
    try:
        from dotenv import load_dotenv

        load_dotenv(_env_file, override=False)
    except ImportError:
        pass


def _bool(name: str, default: bool = False) -> bool:
    raw = os.environ.get(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


# --- Google Cloud project / services ---------------------------------------
# On Cloud Run, GOOGLE_CLOUD_PROJECT and K_SERVICE are injected automatically.
GCP_PROJECT: str | None = os.environ.get("GOOGLE_CLOUD_PROJECT") or os.environ.get(
    "GCP_PROJECT"
)
GCP_LOCATION: str = os.environ.get("GCP_LOCATION", "asia-southeast1")
ON_CLOUD_RUN: bool = bool(os.environ.get("K_SERVICE"))

# Firestore is used whenever a project is known (Cloud Run or local with creds).
USE_FIRESTORE: bool = _bool("USE_FIRESTORE", default=bool(GCP_PROJECT))

# Cloud Storage bucket for uploaded invoice PDFs. Empty -> local ./uploads dir.
GCS_BUCKET: str = os.environ.get("GCS_BUCKET", "")

# --- Gemini -----------------------------------------------------------------
GEMINI_API_KEY: str | None = os.environ.get("GEMINI_API_KEY") or os.environ.get(
    "GOOGLE_API_KEY"
)
# ADK + google-genai read GOOGLE_API_KEY; mirror the alias so both work.
if GEMINI_API_KEY and not os.environ.get("GOOGLE_API_KEY"):
    os.environ["GOOGLE_API_KEY"] = GEMINI_API_KEY

GEMINI_MODEL: str = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash")
# Prefer the Gemini API (developer key). Set USE_VERTEX_AI=true to use Vertex AI
# with the service-account credentials on Cloud Run instead.
USE_VERTEX_AI: bool = _bool("USE_VERTEX_AI", default=False)
# ADK + google-genai switch to Vertex AI via these env vars; set them so the
# agent and the extraction client agree on the auth path.
if USE_VERTEX_AI and GCP_PROJECT:
    os.environ.setdefault("GOOGLE_GENAI_USE_VERTEXAI", "true")
    os.environ.setdefault("GOOGLE_CLOUD_PROJECT", GCP_PROJECT)
    os.environ.setdefault("GOOGLE_CLOUD_LOCATION", GCP_LOCATION)

# --- Behaviour --------------------------------------------------------------
# Google Sign-In (optional): OAuth Web client ID. The frontend renders the
# Google button only when NEXT_PUBLIC_GOOGLE_CLIENT_ID is set; the backend
# verifies ID tokens against GOOGLE_CLIENT_ID.
GOOGLE_CLIENT_ID: str = os.environ.get("GOOGLE_CLIENT_ID", "")

# Seconds the live processing pipeline lingers on each visible phase so the
# frontend timeline streams step-by-step.
PHASE_DELAY_SECONDS: float = float(os.environ.get("PHASE_DELAY_SECONDS", "1.3"))

# Confidence threshold under which an invoice is routed for human review.
CONFIDENCE_THRESHOLD: float = float(os.environ.get("CONFIDENCE_THRESHOLD", "85"))

# Hard timeout for one full agentic verification run.
AGENT_TIMEOUT_SECONDS: int = int(os.environ.get("AGENT_TIMEOUT_SECONDS", "150"))

PORT: int = int(os.environ.get("PORT", "8080"))

# Seed credentials for the demo account created by `python -m app.seed`.
DEMO_EMAIL: str = os.environ.get("DEMO_EMAIL", "ashraful.islam@invoicesheriff.io")
DEMO_PASSWORD: str = os.environ.get("DEMO_PASSWORD", "Sheriff2026!")
DEMO_USER_NAME: str = os.environ.get("DEMO_USER_NAME", "Ashraful Islam")
