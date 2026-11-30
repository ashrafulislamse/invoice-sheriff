"""Isolate-scoped runtime state — the Worker `env` object (bindings).

The ASGI adapter injects the Worker env into every request's ASGI scope. A
global FastAPI dependency stashes it here on each request so that non-request
contexts (background tasks, config lookups) can reach bindings too. Bindings
are stable for the life of the isolate, so the last stashed env is always a
valid handle on DB / BUCKET.
"""

from __future__ import annotations

from typing import Any, Optional

_env: Optional[Any] = None


def set_env(env: Any) -> None:
    global _env
    _env = env


def env() -> Any:
    if _env is None:
        raise RuntimeError(
            "Worker env is not available — no request has been handled yet."
        )
    return _env
