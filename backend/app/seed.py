"""Idempotent seeding — loads backend/app/seed_data.json (generated from the
frontend's mock data) into Firestore on first boot, and ensures the demo auth
account exists. Safe to run on every startup.
"""

from __future__ import annotations

import json
import os
from typing import Any, Dict

from . import config, data

SEED_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "seed_data.json")


def load_seed() -> Dict[str, Any]:
    if not os.path.isfile(SEED_PATH):
        return {}
    with open(SEED_PATH, "r", encoding="utf-8") as fh:
        return json.load(fh)


def seed_all() -> None:
    seed = load_seed()
    store = data.get_store()

    if seed and store.count(data.INVOICES) == 0:
        for invoice in seed.get("invoices", []):
            store.upsert(data.INVOICES, invoice["id"], invoice)
        for po in seed.get("purchaseOrders", []):
            store.upsert(data.PURCHASE_ORDERS, po["poNumber"], po)
        for event in seed.get("auditEvents", []):
            store.upsert(data.AUDIT_EVENTS, event["id"], event)
        for notification in seed.get("notifications", []):
            store.upsert(data.NOTIFICATIONS, notification["id"], notification)
        for user in seed.get("users", []):
            store.upsert(data.USERS, user["id"], user)
        for team in seed.get("teams", []):
            store.upsert(data.TEAMS, team["id"], team)
        for integration in seed.get("integrations", []):
            store.upsert(data.INTEGRATIONS, integration["id"], integration)
        if seed.get("settings"):
            store.upsert(data.APP_STATE, "settings", seed["settings"])
        if seed.get("preferences"):
            store.upsert(data.APP_STATE, "preferences", seed["preferences"])
        print(f"[seed] loaded {len(seed.get('invoices', []))} invoices, "
              f"{len(seed.get('purchaseOrders', []))} purchase orders")

    if store.get(data.APP_STATE, "counters") is None:
        store.upsert(data.APP_STATE, "counters", {"nextInvoiceNumber": 1060})

    _ensure_demo_account()


def _ensure_demo_account() -> None:
    """The demo sign-in account (real bcrypt-hashed credentials)."""
    import bcrypt

    store = data.get_store()
    for user in store.list(data.USERS):
        if user.get("email") == config.DEMO_EMAIL:
            if not user.get("passwordHash"):
                store.patch(
                    data.USERS,
                    user["id"],
                    {"passwordHash": bcrypt.hashpw(config.DEMO_PASSWORD.encode(), bcrypt.gensalt()).decode()},
                )
            return
    store.upsert(
        data.USERS,
        "usr_demo",
        {
            "id": "usr_demo",
            "name": config.DEMO_USER_NAME,
            "email": config.DEMO_EMAIL,
            "role": "Finance Manager",
            "team": "Finance Team",
            "status": "active",
            "joinedAt": "2025-11-04T00:00:00+08:00",
            "lastActive": "—",
            "reportsTo": "—",
            "twoFactorEnabled": True,
            "lastLogin": "—",
            "avatarInitials": "JH",
            "passwordHash": bcrypt.hashpw(config.DEMO_PASSWORD.encode(), bcrypt.gensalt()).decode(),
        },
    )
    print(f"[seed] demo account ready ({config.DEMO_EMAIL})")
