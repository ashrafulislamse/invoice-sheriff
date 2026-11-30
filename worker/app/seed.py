"""Idempotent seeding — loads app/seed_data.json (generated from the frontend's
mock data) into D1 on first boot, and ensures the demo auth account exists.
Safe to run on every cold start; invoked lazily from the first request (the
D1 binding is only reachable once a request provides the Worker env).
"""

from __future__ import annotations

import json
from typing import Any, Dict

from . import config, data, passwords
from .seed_data import SEED

_seeded = False


def load_seed() -> Dict[str, Any]:
    """Seed records live in app/seed_data.py — the bundler only packages
    .py files, so a sibling JSON file would silently be missing in prod."""
    return SEED or {}


async def ensure_seeded() -> None:
    global _seeded
    if _seeded:
        return
    await seed_all()
    _seeded = True


async def seed_all() -> None:
    seed = load_seed()
    store = await data.get_store()

    if seed and await store.count(data.INVOICES) == 0:
        for invoice in seed.get("invoices", []):
            await store.upsert(data.INVOICES, invoice["id"], invoice)
        for po in seed.get("purchaseOrders", []):
            await store.upsert(data.PURCHASE_ORDERS, po["poNumber"], po)
        for event in seed.get("auditEvents", []):
            await store.upsert(data.AUDIT_EVENTS, event["id"], event)
        for notification in seed.get("notifications", []):
            await store.upsert(data.NOTIFICATIONS, notification["id"], notification)
        for user in seed.get("users", []):
            await store.upsert(data.USERS, user["id"], user)
        for team in seed.get("teams", []):
            await store.upsert(data.TEAMS, team["id"], team)
        for integration in seed.get("integrations", []):
            await store.upsert(data.INTEGRATIONS, integration["id"], integration)
        if seed.get("settings"):
            await store.upsert(data.APP_STATE, "settings", seed["settings"])
        if seed.get("preferences"):
            await store.upsert(data.APP_STATE, "preferences", seed["preferences"])
        print(f"[seed] loaded {len(seed.get('invoices', []))} invoices, "
              f"{len(seed.get('purchaseOrders', []))} purchase orders")

    if await store.get(data.APP_STATE, "counters") is None:
        await store.upsert(data.APP_STATE, "counters", {"nextInvoiceNumber": 1060})

    await _ensure_demo_account()


async def _ensure_demo_account() -> None:
    """The demo sign-in account (real PBKDF2-hashed credentials)."""
    store = await data.get_store()
    for user in await store.list(data.USERS):
        if user.get("email") == config.DEMO_EMAIL:
            if not user.get("passwordHash"):
                await store.patch(
                    data.USERS,
                    user["id"],
                    {"passwordHash": passwords.hash_password(config.DEMO_PASSWORD)},
                )
            return
    await store.upsert(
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
            "passwordHash": passwords.hash_password(config.DEMO_PASSWORD),
        },
    )
    print(f"[seed] demo account ready ({config.DEMO_EMAIL})")
