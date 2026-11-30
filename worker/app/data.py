"""Data layer — D1 (SQLite) in production, one JSON document per row.

The Cloud Run build used Firestore (or in-memory dicts); this port keeps the
exact same document-store contract — every record is a plain JSON-safe dict
with the frontend's camelCase keys — so the REST layer serves the frontend's
TypeScript types verbatim.

Schema (schema.sql): documents(collection TEXT, id TEXT, data TEXT JSON).
"""

from __future__ import annotations

import json
from typing import Any, Dict, List, Optional

from . import runtime

# Collection names (kept identical to the Cloud Run build).
INVOICES = "invoices"
PURCHASE_ORDERS = "purchase_orders"
AUDIT_EVENTS = "audit_events"
NOTIFICATIONS = "notifications"
USERS = "users"
TEAMS = "teams"
INTEGRATIONS = "integrations"
SESSIONS = "sessions"
APP_STATE = "app_state"  # small key/value docs (settings, counters)


def _deep_merge(base: Dict[str, Any], patch: Dict[str, Any]) -> Dict[str, Any]:
    merged = dict(base)
    for key, value in patch.items():
        if isinstance(value, dict) and isinstance(merged.get(key), dict):
            merged[key] = _deep_merge(merged[key], value)
        else:
            merged[key] = value
    return merged


def _to_py_rows(results: Any) -> List[dict]:
    """Convert a D1 `.all()` results object into a list of plain dicts.

    In the workers-py FFI the rows are JS objects proxied into Python;
    `.to_py()` is not always available on them, so read values through
    the mapping interface instead.
    """
    if results is None:
        return []
    try:
        py_rows = results.to_py()
        if isinstance(py_rows, list):
            return py_rows
    except AttributeError:
        pass
    rows: List[dict] = []
    for row in results:
        rows.append({k: _row_value(row, k) for k in row.keys()})
    return rows


def _row_value(row: Any, key: str) -> Any:
    """Read one column value from a D1 row (JsProxy or plain dict)."""
    if isinstance(row, dict):
        return row[key]
    try:
        return row.to_py()[key]
    except AttributeError:
        return row[key]


class D1Store:
    """Async document store over a D1 binding. Doc ids must not contain '/'."""

    def __init__(self, db: Any) -> None:
        self._db = db

    async def list(self, coll: str) -> List[dict]:
        result = await self._db.prepare(
            "SELECT data FROM documents WHERE collection = ?1"
        ).bind(coll).all()
        rows = _to_py_rows(result.results)
        return [json.loads(row["data"]) for row in rows]

    async def get(self, coll: str, doc_id: str) -> Optional[dict]:
        row = await self._db.prepare(
            "SELECT data FROM documents WHERE collection = ?1 AND id = ?2"
        ).bind(coll, doc_id).first()
        if row is None:
            return None
        return json.loads(_row_value(row, "data"))

    async def upsert(self, coll: str, doc_id: str, doc: dict) -> dict:
        payload = json.dumps(doc, ensure_ascii=False, default=str)
        await self._db.prepare(
            "INSERT INTO documents (collection, id, data) VALUES (?1, ?2, ?3) "
            "ON CONFLICT(collection, id) DO UPDATE SET data = ?3"
        ).bind(coll, doc_id, payload).run()
        return dict(doc)

    async def patch(self, coll: str, doc_id: str, patch: dict) -> Optional[dict]:
        current = await self.get(coll, doc_id)
        if current is None:
            return None
        merged = _deep_merge(current, patch)
        return await self.upsert(coll, doc_id, merged)

    async def delete(self, coll: str, doc_id: str) -> None:
        await self._db.prepare(
            "DELETE FROM documents WHERE collection = ?1 AND id = ?2"
        ).bind(coll, doc_id).run()

    async def count(self, coll: str) -> int:
        row = await self._db.prepare(
            "SELECT COUNT(*) AS n FROM documents WHERE collection = ?1"
        ).bind(coll).first()
        if row is None:
            return 0
        return int(_row_value(row, "n"))


_store: D1Store | None = None


async def get_store() -> D1Store:
    global _store
    if _store is None:
        _store = D1Store(runtime.env().DB)
        print("[data] using D1 binding DB")
    return _store


# --- Small helpers used across the API layer --------------------------------


def now_iso() -> str:
    from datetime import datetime, timezone

    return datetime.now(timezone.utc).isoformat()


async def find_invoice(invoice_id: str) -> Optional[dict]:
    """Invoices are addressable by doc id OR invoice number."""
    store = await get_store()
    doc = await store.get(INVOICES, invoice_id)
    if doc is not None:
        return doc
    for inv in await store.list(INVOICES):
        if inv.get("invoiceNumber") == invoice_id:
            return inv
    return None


async def save_invoice(invoice: dict) -> dict:
    store = await get_store()
    return await store.upsert(INVOICES, invoice["id"], invoice)


async def patch_invoice(invoice_id: str, patch: dict) -> Optional[dict]:
    store = await get_store()
    return await store.patch(INVOICES, invoice_id, patch)


async def sorted_invoices() -> List[dict]:
    store = await get_store()
    invoices = await store.list(INVOICES)
    return sorted(invoices, key=lambda i: i.get("uploadedAt", ""), reverse=True)


async def add_audit_event(event: dict) -> dict:
    """Event must already carry id/timestamp; fills sensible defaults."""
    from . import ids

    record = {
        "id": event.get("id") or ids.audit_id(),
        "timestamp": event.get("timestamp") or now_iso(),
        "ipAddress": event.get("ipAddress", "192.168.10.21"),
        "status": event.get("status", "success"),
        "actor": event.get("actor", "Invoice Sheriff AI"),
        "action": event["action"],
        "module": event.get("module", "System"),
        "description": event["description"],
    }
    if event.get("invoiceId"):
        record["invoiceId"] = event["invoiceId"]
    store = await get_store()
    await store.upsert(AUDIT_EVENTS, record["id"], record)
    return record


async def sorted_audit_events() -> List[dict]:
    store = await get_store()
    events = await store.list(AUDIT_EVENTS)
    return sorted(events, key=lambda e: e.get("timestamp", ""), reverse=True)


async def add_notification(notification: dict) -> dict:
    from . import ids

    record = {
        "id": notification.get("id") or ids.notification_id(),
        "timestamp": notification.get("timestamp") or now_iso(),
        "read": notification.get("read", False),
        "muted": notification.get("muted", False),
        "type": notification.get("type", "system"),
        "title": notification["title"],
        "description": notification["description"],
        "module": notification.get("module", "System"),
    }
    if notification.get("link"):
        record["link"] = notification["link"]
    store = await get_store()
    await store.upsert(NOTIFICATIONS, record["id"], record)
    return record


async def sorted_notifications() -> List[dict]:
    store = await get_store()
    items = await store.list(NOTIFICATIONS)
    return sorted(items, key=lambda n: n.get("timestamp", ""), reverse=True)
