"""Fireworks AI client — direct OpenAI-compatible chat-completions.

The Worker calls https://api.fireworks.ai/inference/v1/chat/completions
directly: Fireworks is not a native AI Gateway provider, and billing runs on
the user's own Fireworks API key (no Workers AI binding, no unified-billing
coupling). Outbound HTTP uses the JS `fetch` global via the Pyodide FFI —
the same pattern as the Google tokeninfo verification in main.py: the
response is read as text and parsed with json.loads, so no JsProxy handling
is needed.
"""

from __future__ import annotations

import json
from typing import Any, Dict, List, Optional

from . import config


class FireworksError(Exception):
    """Raised when a Fireworks chat-completions call fails."""

    def __init__(self, message: str, status: int = 0):
        super().__init__(message)
        self.status = status


def configured() -> bool:
    return bool(config.get("FIREWORKS_API_KEY", ""))


def _endpoint() -> str:
    return str(config.FIREWORKS_BASE_URL).rstrip("/") + "/chat/completions"


def _request_options(payload: Dict[str, Any]) -> Any:
    """Fetch options as a JS object (nested dicts converted recursively)."""
    from js import Object
    from pyodide.ffi import to_js as _to_js

    return _to_js(
        {
            "method": "POST",
            "headers": {
                "Content-Type": "application/json",
                "Accept": "application/json",
                "Authorization": f"Bearer {config.get('FIREWORKS_API_KEY', '')}",
            },
            "body": json.dumps(payload),
        },
        dict_converter=Object.fromEntries,
    )


async def chat_completion(
    messages: List[Dict[str, Any]],
    *,
    tools: Optional[List[Dict[str, Any]]] = None,
    temperature: float = 0,
    max_tokens: int = 4096,
    response_format: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """One chat-completions round-trip; returns the assistant message dict.

    The message carries `content` (str) and, when the model wants to call
    tools, `tool_calls` (list of {id, type, function: {name, arguments}}).
    """
    from js import fetch as js_fetch

    payload: Dict[str, Any] = {
        "model": config.FIREWORKS_MODEL,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }
    if tools:
        payload["tools"] = tools
        payload["tool_choice"] = "auto"
    if response_format:
        payload["response_format"] = response_format

    response = await js_fetch(_endpoint(), _request_options(payload))
    text = str(await response.text())
    status = int(getattr(response, "status", 0) or 0)
    if status != 200:
        raise FireworksError(f"Fireworks API returned HTTP {status}: {text[:300]}", status)
    try:
        data = json.loads(text)
    except ValueError as exc:
        raise FireworksError(f"Fireworks returned a non-JSON body: {text[:200]}") from exc
    choices = data.get("choices") or []
    if not choices:
        raise FireworksError(f"Fireworks response had no choices: {str(data)[:200]}")
    return choices[0].get("message") or {}
