"""Data layer — Firestore in production, in-memory dicts for local development.

Every collection stores plain JSON-safe dicts so the REST layer can serve the
frontend's TypeScript types verbatim (camelCase keys preserved).
"""

from __future__ import annotations

import threading
from typing import Any, Dict, List, Optional

from . import config

# Firestore (and in-memory) collection names.
INVOICES = "invoices"
PURCHASE_ORDERS = "purchase_orders"
AUDIT_EVENTS = "audit_events"
NOTIFICATIONS = "notifications"
USERS = "users"
TEAMS = "teams"
INTEGRATIONS = "integrations"
SESSIONS = "sessions"
APP_STATE = "app_state"  # small key/value docs (settings, counters)


class MemoryStore:
    """Process-local store used when no Google Cloud project is configured."""

    def __init__(self) -> None:
        self._collections: Dict[str, Dict[str, dict]] = {}
        self._lock = threading.RLock()

    def list(self, coll: str) -> List[dict]:
        with self._lock:
            return list(self._collections.setdefault(coll, {}).values())

    def get(self, coll: str, doc_id: str) -> Optional[dict]:
        with self._lock:
            doc = self._collections.setdefault(coll, {}).get(doc_id)
            return dict(doc) if doc else None

    def upsert(self, coll: str, doc_id: str, doc: dict) -> dict:
        with self._lock:
            self._collections.setdefault(coll, {})[doc_id] = dict(doc)
            return dict(doc)

    def patch(self, coll: str, doc_id: str, patch: dict) -> Optional[dict]:
        with self._lock:
            colls = self._collections.setdefault(coll, {})
            current = colls.get(doc_id)
            if current is None:
                return None
            merged = dict(current)
            for key, value in patch.items():
                if isinstance(value, dict) and isinstance(merged.get(key), dict):
                    merged[key] = {**merged[key], **value}
                else:
                    merged[key] = value
            colls[doc_id] = merged
            return dict(merged)

    def delete(self, coll: str, doc_id: str) -> None:
        with self._lock:
            self._collections.setdefault(coll, {}).pop(doc_id, None)

    def count(self, coll: str) -> int:
        with self._lock:
            return len(self._collections.setdefault(coll, {}))


class FirestoreStore:
    """Thin sync wrapper over Firestore Native. Doc ids must not contain '/'."""

    def __init__(self) -> None:
        from google.cloud import firestore  # imported lazily

        self._db = firestore.Client(project=config.GCP_PROJECT)

    def list(self, coll: str) -> List[dict]:
        return [dict(doc.to_dict()) for doc in self._db.collection(coll).stream()]

    def get(self, coll: str, doc_id: str) -> Optional[dict]:
        snap = self._db.collection(coll).document(doc_id).get()
        return dict(snap.to_dict()) if snap.exists else None

    def upsert(self, coll: str, doc_id: str, doc: dict) -> dict:
        self._db.collection(coll).document(doc_id).set(dict(doc), merge=True)
        return dict(doc)

    def patch(self, coll: str, doc_id: str, patch: dict) -> Optional[dict]:
        ref = self._db.collection(coll).document(doc_id)
        # Firestore dot-paths express nested merges (approval.status -> ...).
        flat: Dict[str, Any] = {}

        def flatten(prefix: str, value: Any) -> None:
            if isinstance(value, dict):
                for k, v in value.items():
                    flatten(f"{prefix}.{k}" if prefix else k, v)
            else:
                flat[prefix] = value

        flatten("", patch)
        ref.update(flat)
        return self.get(coll, doc_id)

    def delete(self, coll: str, doc_id: str) -> None:
        self._db.collection(coll).document(doc_id).delete()

    def count(self, coll: str) -> int:
        return len(self.list(coll))


_store: MemoryStore | FirestoreStore | None = None


def get_store() -> MemoryStore | FirestoreStore:
    global _store
    if _store is None:
        if config.USE_FIRESTORE:
            try:
                _store = FirestoreStore()
                print(f"[data] using Firestore (project={config.GCP_PROJECT})")
            except Exception as exc:  # pragma: no cover - credentials missing etc.
                print(f"[data] Firestore unavailable ({exc}); using in-memory store")
                _store = MemoryStore()
        else:
            print("[data] no Google Cloud project configured; using in-memory store")
            _store = MemoryStore()
    return _store


# --- Small helpers used across the API layer --------------------------------


def now_iso() -> str:
    from datetime import datetime, timezone

    return datetime.now(timezone.utc).isoformat()


def find_invoice(invoice_id: str) -> Optional[dict]:
    """Invoices are addressable by doc id OR invoice number."""
    store = get_store()
    doc = store.get(INVOICES, invoice_id)
    if doc is not None:
        return doc
    for inv in store.list(INVOICES):
        if inv.get("invoiceNumber") == invoice_id:
            return inv
    return None


def save_invoice(invoice: dict) -> dict:
    return get_store().upsert(INVOICES, invoice["id"], invoice)


def patch_invoice(invoice_id: str, patch: dict) -> Optional[dict]:
    return get_store().patch(INVOICES, invoice_id, patch)


def sorted_invoices() -> List[dict]:
    invoices = get_store().list(INVOICES)
    return sorted(invoices, key=lambda i: i.get("uploadedAt", ""), reverse=True)


def add_audit_event(event: dict) -> dict:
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
    get_store().upsert(AUDIT_EVENTS, record["id"], record)
    return record


def sorted_audit_events() -> List[dict]:
    events = get_store().list(AUDIT_EVENTS)
    return sorted(events, key=lambda e: e.get("timestamp", ""), reverse=True)


def add_notification(notification: dict) -> dict:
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
    get_store().upsert(NOTIFICATIONS, record["id"], record)
    return record


def sorted_notifications() -> List[dict]:
    items = get_store().list(NOTIFICATIONS)
    return sorted(items, key=lambda n: n.get("timestamp", ""), reverse=True)
