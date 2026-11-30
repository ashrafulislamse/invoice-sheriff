"""Id generators — short, sortable, human-friendly."""

from __future__ import annotations

import secrets
import time

_counter = 0


def _stamp() -> str:
    global _counter
    _counter = (_counter + 1) % 1000
    return f"{int(time.time() * 1000):x}{_counter:03d}"


def audit_id() -> str:
    return f"evt_{_stamp()}{secrets.token_hex(2)}"


def notification_id() -> str:
    return f"ntf_{_stamp()}{secrets.token_hex(2)}"


def session_token() -> str:
    return secrets.token_urlsafe(32)


def reference_id(prefix: str = "REF") -> str:
    return f"{prefix}-{time.strftime('%Y%m%d')}-{_stamp()}"


def invoice_number(seq: int) -> str:
    return f"INV-{seq}"
