"""Invoice Sheriff worker — configuration (Cloudflare Workers flavour).

Values resolve in this order:
  1. real environment variables (local `wrangler dev` with a .env file),
  2. the Worker `env` object — wrangler.jsonc `vars` and secrets,
  3. the built-in default.

The `env` object only exists once a request has been handled, so all values
are resolved lazily via module `__getattr__` — never at import time.
"""

from __future__ import annotations

import os

from . import runtime

_DEFAULTS = {
    # Fireworks AI (OpenAI-compatible chat completions) for extraction + the
    # agent loop. FIREWORKS_API_KEY is a Worker secret (wrangler secret put).
    "FIREWORKS_MODEL": "accounts/fireworks/models/glm-5p3-flash",
    "FIREWORKS_BASE_URL": "https://api.fireworks.ai/inference/v1",
    "FIREWORKS_API_KEY": "",
    # "agent" = Fireworks function-calling loop; "scripted" = deterministic tools.
    "AGENT_MODE": "agent",
    # Seconds the live processing pipeline lingers on each visible phase.
    "PHASE_DELAY_SECONDS": "1.3",
    # Confidence threshold under which an invoice is routed for human review.
    "CONFIDENCE_THRESHOLD": "85",
    # Hard timeout for one full agentic verification run.
    "AGENT_TIMEOUT_SECONDS": "150",
    # Demo account (created by the seed on first boot).
    "DEMO_EMAIL": "ashraful.islam@invoicesheriff.io",
    "DEMO_PASSWORD": "Sheriff2026!",
    "DEMO_USER_NAME": "Ashraful Islam",
    # Google Sign-In (optional) — when set, ID tokens are verified against it.
    "GOOGLE_CLIENT_ID": "",
}


def _raw(name: str) -> str | None:
    value = os.environ.get(name)
    if value is not None:
        return value
    try:
        from_env = getattr(runtime.env(), name, None)
    except RuntimeError:
        from_env = None
    if from_env is None:
        return None
    return str(from_env)


def get(name: str, default: str | None = None) -> str | None:
    value = _raw(name)
    if value is None:
        return _DEFAULTS.get(name, default)
    return value


def get_bool(name: str, default: bool = False) -> bool:
    value = _raw(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def _num(name: str, cast, default: str) -> float | int:
    try:
        return cast(get(name, default))
    except (TypeError, ValueError):
        return cast(default)


def __getattr__(name: str):  # PEP 562 — lazy attribute access
    if name in {"FIREWORKS_MODEL", "FIREWORKS_BASE_URL", "FIREWORKS_API_KEY", "AGENT_MODE"}:
        return get(name, "")
    if name == "PHASE_DELAY_SECONDS":
        return _num("PHASE_DELAY_SECONDS", float, "1.3")
    if name == "CONFIDENCE_THRESHOLD":
        return _num("CONFIDENCE_THRESHOLD", float, "85")
    if name == "AGENT_TIMEOUT_SECONDS":
        return _num("AGENT_TIMEOUT_SECONDS", int, "150")
    if name in {"DEMO_EMAIL", "DEMO_PASSWORD", "DEMO_USER_NAME", "GOOGLE_CLIENT_ID"}:
        return get(name, "")
    if name == "MAX_UPLOAD_BYTES":
        return 10 * 1024 * 1024
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
