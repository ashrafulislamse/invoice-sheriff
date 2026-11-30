"""Invoice Sheriff API — FastAPI on a Python Worker (Cloudflare).

Contract-mirrors the frontend service layer (src/services/*.ts) so the
frontend's mock services swap to these endpoints with zero component changes.
This is the Cloudflare port of the Cloud Run build: D1 replaces Firestore,
R2 replaces Cloud Storage, and AI extraction + the agent loop run on Fireworks
(GLM 5.3 Flash) via its OpenAI-compatible chat-completions API.

Run locally:  uv run pywrangler dev   (worker/)
"""

from __future__ import annotations

import re
from typing import Any, Dict, List, Optional

from fastapi import BackgroundTasks, Depends, FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel

from app import config, data, ids, passwords, pipeline, runtime, seed, storage
from app.agent import extraction, tools
from app.data import APP_STATE, AUDIT_EVENTS, INTEGRATIONS, INVOICES, SESSIONS, TEAMS, USERS

app = FastAPI(
    title="Invoice Sheriff API",
    description="Autonomous AI invoice-verification backend (Fireworks GLM agent + D1 + R2 on Cloudflare).",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

EMAIL_PATTERN = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
MAX_UPLOAD_BYTES = 10 * 1024 * 1024


async def _bootstrap_env(request: Request) -> None:
    """Stashes the Worker env (bindings) for background work and seeds D1 once."""
    env = request.scope.get("env")
    if env is not None:
        runtime.set_env(env)
        await seed.ensure_seeded()


# Runs before every endpoint; D1/R2 bindings become available app-wide.
app.router.dependencies = [Depends(_bootstrap_env)]


# --- request models -----------------------------------------------------------


class SignInRequest(BaseModel):
    email: str
    password: str
    remember: bool = False


class SignUpRequest(BaseModel):
    name: str
    email: str
    password: str


class ResetRequest(BaseModel):
    email: str


class ApprovalActionRequest(BaseModel):
    comment: Optional[str] = None


class RequestChangesRequest(BaseModel):
    comment: str


class InviteRequest(BaseModel):
    name: str
    email: str
    role: str
    team: str


class CreateTeamRequest(BaseModel):
    name: str
    description: str


# --- auth helpers ---------------------------------------------------------------


async def _session_user(request: Request) -> Optional[Dict[str, Any]]:
    auth = request.headers.get("authorization", "")
    token = auth.removeprefix("Bearer ").strip()
    if not token:
        return None
    store = await data.get_store()
    session = await store.get(SESSIONS, token)
    return session.get("user") if session else None


async def _require_user(request: Request) -> Dict[str, Any]:
    user = await _session_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required.")
    return user


async def _actor_name(request: Request) -> str:
    user = await _session_user(request)
    return user["name"] if user else config.DEMO_USER_NAME


async def _find_user_by_email(email: str) -> Optional[Dict[str, Any]]:
    store = await data.get_store()
    for user in await store.list(USERS):
        if user.get("email", "").lower() == email.lower():
            return user
    return None


async def _create_session(user: Dict[str, Any], provider: str) -> str:
    token = ids.session_token()
    store = await data.get_store()
    await store.upsert(
        SESSIONS,
        token,
        {
            "token": token,
            "user": {"name": user["name"], "email": user["email"]},
            "provider": provider,
            "createdAt": data.now_iso(),
        },
    )
    return token


# --- health --------------------------------------------------------------------


@app.get("/api/health")
async def health() -> Dict[str, Any]:
    from app.agent import sheriff_agent

    return {
        "status": "ok",
        "service": "invoice-sheriff-api",
        "mode": {
            "d1": True,
            "fireworks": extraction.fireworks_configured(),
            "model": config.FIREWORKS_MODEL,
            "adk": sheriff_agent.ADK_AVAILABLE,
            "agentActive": sheriff_agent.agent_available(),
            "agentMode": config.AGENT_MODE,
            "r2Bucket": "invoice-sheriff-uploads",
        },
    }


# --- auth ------------------------------------------------------------------------


@app.post("/api/auth/signin")
async def signin(payload: SignInRequest) -> Dict[str, Any]:
    if not EMAIL_PATTERN.match(payload.email) or len(payload.password) < 8:
        return {"ok": False, "error": "Invalid email or password."}
    user = await _find_user_by_email(payload.email)
    password_hash = (user or {}).get("passwordHash")
    if not user or not password_hash or not passwords.verify_password(
        payload.password, password_hash
    ):
        return {"ok": False, "error": "Invalid email or password."}
    if user.get("status") != "active":
        return {
            "ok": False,
            "error": "This account has been deactivated. Contact an administrator.",
        }
    token = await _create_session(user, "password")
    await data.add_audit_event(
        {
            "actor": user["name"],
            "action": "Sign in",
            "module": "System",
            "description": "User signed in to Invoice Sheriff.",
            "status": "success",
        }
    )
    return {"ok": True, "user": {"name": user["name"], "email": user["email"]}, "token": token}


@app.post("/api/auth/signup")
async def signup(payload: SignUpRequest) -> Dict[str, Any]:
    if len(payload.name.strip()) < 2:
        return {"ok": False, "error": "Please enter your full name."}
    if not EMAIL_PATTERN.match(payload.email):
        return {"ok": False, "error": "Enter a valid email address."}
    if len(payload.password) < 8:
        return {"ok": False, "error": "Password must be at least 8 characters."}
    if await _find_user_by_email(payload.email):
        return {"ok": False, "error": "An account with this email already exists."}

    initials = "".join(part[0] for part in payload.name.strip().split()[:2]).upper()
    user_id = f"usr_{ids.session_token()[:10]}"
    store = await data.get_store()
    await store.upsert(
        USERS,
        user_id,
        {
            "id": user_id,
            "name": payload.name.strip(),
            "email": payload.email,
            "role": "Approver",
            "team": "Finance Team",
            "status": "active",
            "joinedAt": data.now_iso(),
            "lastActive": "—",
            "reportsTo": config.DEMO_USER_NAME,
            "twoFactorEnabled": False,
            "lastLogin": "—",
            "avatarInitials": initials,
            "passwordHash": passwords.hash_password(payload.password),
        },
    )
    await data.add_audit_event(
        {
            "actor": payload.name.strip(),
            "action": "Account created",
            "module": "System",
            "description": f"New account registered for {payload.email}.",
            "status": "success",
        }
    )
    return {"ok": True, "user": {"name": payload.name.strip(), "email": payload.email}}


@app.post("/api/auth/demo")
async def demo_session() -> Dict[str, Any]:
    user = await _find_user_by_email(config.DEMO_EMAIL) or {
        "name": config.DEMO_USER_NAME,
        "email": config.DEMO_EMAIL,
    }
    token = await _create_session(user, "demo")
    await data.add_audit_event(
        {
            "actor": user["name"],
            "action": "Demo session started",
            "module": "System",
            "description": "User entered the demo environment without full credentials.",
            "status": "info",
        }
    )
    return {"ok": True, "user": {"name": user["name"], "email": user["email"]}, "token": token}


class GoogleAuthRequest(BaseModel):
    credential: str


async def _verify_google_id_token(credential: str) -> Dict[str, Any]:
    """Verifies a Google Identity Services ID token via the tokeninfo endpoint
    (google-auth's native dependencies cannot load in the Workers runtime)."""
    from js import fetch as js_fetch

    response = await js_fetch(
        f"https://oauth2.googleapis.com/tokeninfo?id_token={credential}"
    )
    if response.status != 200:
        raise ValueError("tokeninfo verification failed")
    import json as _json

    info = _json.loads(str(await response.text()))
    if info.get("aud") != config.GOOGLE_CLIENT_ID:
        raise ValueError("token audience mismatch")
    return info


@app.post("/api/auth/google")
async def google_signin(payload: GoogleAuthRequest) -> Dict[str, Any]:
    """Google Sign-In: verify the GIS ID token, then find-or-create the user."""
    if not config.GOOGLE_CLIENT_ID:
        return {"ok": False, "error": "Google sign-in is not configured on this server."}
    try:
        info = await _verify_google_id_token(payload.credential)
    except Exception:
        return {"ok": False, "error": "Google sign-in failed — the token could not be verified."}
    if not isinstance(info, dict) or info.get("iss") not in (
        "accounts.google.com",
        "https://accounts.google.com",
    ):
        return {"ok": False, "error": "Google sign-in failed — invalid token issuer."}
    email = (info.get("email") or "").strip().lower()
    if not EMAIL_PATTERN.match(email):
        return {"ok": False, "error": "Google sign-in failed — no verified email in the token."}

    user = await _find_user_by_email(email)
    if not user:
        name = (info.get("name") or email.split("@")[0]).strip()
        initials = "".join(part[0] for part in name.split()[:2]).upper()
        user_id = f"usr_{ids.session_token()[:10]}"
        user = {
            "id": user_id,
            "name": name,
            "email": email,
            "role": "Approver",
            "team": "Finance Team",
            "status": "active",
            "joinedAt": data.now_iso(),
            "lastActive": "—",
            "reportsTo": config.DEMO_USER_NAME,
            "twoFactorEnabled": False,
            "lastLogin": "—",
            "avatarInitials": initials,
            "provider": "google",
        }
        store = await data.get_store()
        await store.upsert(USERS, user_id, user)

    token = await _create_session(user, "google")
    await data.add_audit_event(
        {
            "actor": user["name"],
            "action": "Sign in",
            "module": "System",
            "description": f"User signed in with Google ({email}).",
            "status": "success",
        }
    )
    return {"ok": True, "user": {"name": user["name"], "email": user["email"]}, "token": token}


@app.post("/api/auth/reset")
async def reset_password(payload: ResetRequest) -> Dict[str, Any]:
    if not EMAIL_PATTERN.match(payload.email):
        return {"ok": False, "error": "Enter a valid email address."}
    # Privacy-correct: never reveal whether the account exists. No email is sent
    # in this build — the request is recorded in the audit log only.
    await data.add_audit_event(
        {
            "actor": payload.email,
            "action": "Password reset requested",
            "module": "System",
            "description": "A password reset link was requested (no email provider configured).",
            "status": "info",
        }
    )
    return {"ok": True}


@app.post("/api/auth/signout")
async def signout(request: Request) -> Dict[str, Any]:
    auth = request.headers.get("authorization", "")
    token = auth.removeprefix("Bearer ").strip()
    if token:
        store = await data.get_store()
        await store.delete(SESSIONS, token)
    return {"ok": True}


# --- invoices ----------------------------------------------------------------------


@app.get("/api/invoices")
async def list_invoices(request: Request) -> List[Dict[str, Any]]:
    await _require_user(request)
    return await data.sorted_invoices()


@app.get("/api/invoices/{invoice_id}")
async def get_invoice(invoice_id: str, request: Request) -> Dict[str, Any]:
    await _require_user(request)
    invoice = await data.find_invoice(invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found.")
    return invoice


@app.get("/api/invoices/{invoice_id}/state")
async def invoice_state(invoice_id: str, request: Request) -> Dict[str, Any]:
    """Poll target for the live processing page."""
    await _require_user(request)
    invoice = await data.find_invoice(invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found.")
    return invoice


@app.post("/api/invoices/{invoice_id}/advance")
async def invoice_advance(invoice_id: str, request: Request) -> Dict[str, Any]:
    """Alias of /state — the pipeline drives itself; this is the poll."""
    return await invoice_state(invoice_id, request)


@app.get("/api/invoices/{invoice_id}/activity")
async def invoice_activity(invoice_id: str, request: Request) -> List[Dict[str, Any]]:
    await _require_user(request)
    invoice = await data.find_invoice(invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found.")
    return [
        event
        for event in await data.sorted_audit_events()
        if event.get("invoiceId") == invoice["id"]
    ]


@app.get("/api/invoices/{invoice_id}/pdf")
async def download_invoice_pdf(invoice_id: str, request: Request) -> Response:
    """Serves the original stored PDF for one invoice as a download."""
    await _require_user(request)
    invoice = await data.find_invoice(invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found.")
    pdf_uri = invoice.get("pdfUri")
    if not pdf_uri:
        raise HTTPException(
            status_code=404, detail="No original PDF was stored for this invoice."
        )
    pdf_bytes = await storage.load_invoice_pdf(pdf_uri)
    if pdf_bytes is None:
        raise HTTPException(
            status_code=404, detail="PDF content could not be read from storage."
        )
    documents = invoice.get("documents") or []
    raw_name = (documents[0].get("name") if documents else "") or ""
    filename = re.sub(r'[\r\n"]', "", raw_name).strip()
    if not filename:
        filename = f"{invoice.get('invoiceNumber') or 'invoice'}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.post("/api/invoices/upload")
async def upload_invoice(
    request: Request,
    background: BackgroundTasks,
    file: Optional[UploadFile] = File(None),
    file_name: str = Form(""),
) -> Dict[str, Any]:
    await _require_user(request)
    name = file.filename if file and file.filename else file_name
    if not name or not name.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    payload = await file.read() if file else None
    if payload == b"":
        payload = None
    if payload and len(payload) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="File too large — the maximum is 10 MB.")

    now = data.now_iso()
    actor = await _actor_name(request)

    # Known demo file? Re-use (and reset) the seeded record for that journey.
    demo = extraction.demo_extraction_for(name)
    invoice = None
    if demo:
        store = await data.get_store()
        invoice = next(
            (inv for inv in await store.list(INVOICES) if inv.get("invoiceNumber") == demo["invoiceNumber"]),
            None,
        )

    size_label = f"{len(payload) / 1024:.1f} KB" if payload else "—"
    document = {"name": name, "size": size_label, "uploadedAt": now, "type": "pdf"}

    if invoice:
        record = {
            "status": "processing",
            "processingPhase": "received",
            "processingSteps": tools.fresh_steps(),
            "uploadedAt": now,
            "uploadedBy": actor,
            "documents": [document],
            "error": None,
            "confidenceScore": None,
            "discrepancies": [],
            "extractedData": None,
            "matchResult": None,
        }
        await data.patch_invoice(invoice["id"], record)
        invoice_id = invoice["id"]
    else:
        store = await data.get_store()
        counters = await store.get(APP_STATE, "counters") or {"nextInvoiceNumber": 1060}
        number = ids.invoice_number(counters["nextInvoiceNumber"])
        await store.upsert(APP_STATE, "counters", {"nextInvoiceNumber": counters["nextInvoiceNumber"] + 1})
        invoice_id = number
        await data.save_invoice(
            {
                "id": invoice_id,
                "invoiceNumber": demo["invoiceNumber"] if demo else number,
                "vendor": "Unknown Vendor",
                "vendorTaxId": "—",
                "poNumber": None,
                "invoiceDate": "—",
                "dueDate": "—",
                "paymentTerms": "—",
                "currency": "MYR",
                "subtotal": 0,
                "taxAmount": 0,
                "totalAmount": 0,
                "status": "processing",
                "uploadedBy": actor,
                "uploadedAt": now,
                "processingPhase": "received",
                "processingSteps": tools.fresh_steps(),
                "confidenceScore": None,
                "discrepancies": [],
                "approval": {
                    "status": "not_required",
                    "assignedTo": "—",
                    "assignedRole": "—",
                    "priority": "low",
                    "comments": [],
                },
                "lineItems": [],
                "documents": [document],
            }
        )

    if payload:
        saved = await storage_save(invoice_id, name, payload)
        await data.patch_invoice(invoice_id, {"pdfUri": saved["uri"]})

    await data.add_audit_event(
        {
            "actor": actor,
            "action": "Invoice uploaded",
            "module": "Invoice",
            "invoiceId": invoice_id,
            "description": f"{name} uploaded for processing.",
            "status": "success",
        }
    )
    await data.add_notification(
        {
            "type": "uploaded",
            "title": "Invoice uploaded",
            "description": f"{name} was uploaded and queued for AI verification.",
            "module": "Invoices",
            "link": f"/invoices/{invoice_id}",
        }
    )

    background.add_task(pipeline.run_pipeline, invoice_id)
    return {"id": invoice_id}


async def storage_save(invoice_id: str, name: str, payload: bytes) -> dict:
    from app import storage as file_storage

    return await file_storage.save_invoice_pdf(invoice_id, name, payload)


@app.post("/api/invoices/{invoice_id}/retry")
async def retry_invoice(invoice_id: str, request: Request, background: BackgroundTasks) -> Dict[str, Any]:
    await _require_user(request)
    invoice = await data.find_invoice(invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found.")
    actor = await _actor_name(request)
    await data.patch_invoice(
        invoice["id"],
        {
            "status": "processing",
            "processingPhase": "received",
            "processingSteps": tools.fresh_steps(),
            "error": None,
            "confidenceScore": None,
            "discrepancies": [],
            "extractedData": None,
            "matchResult": None,
        },
    )
    await data.add_audit_event(
        {
            "actor": actor,
            "action": "Retry started",
            "module": "Processing",
            "invoiceId": invoice["id"],
            "description": f"Processing retried for {invoice.get('invoiceNumber')}.",
            "status": "info",
        }
    )
    background.add_task(pipeline.run_pipeline, invoice["id"])
    return await data.find_invoice(invoice["id"]) or {}


# --- approvals ------------------------------------------------------------------------


@app.get("/api/approvals")
async def list_approvals(request: Request) -> List[Dict[str, Any]]:
    await _require_user(request)
    return [
        inv
        for inv in await data.sorted_invoices()
        if (inv.get("approval") or {}).get("status") in {"pending", "changes_requested"}
    ]


async def _decide(invoice_id: str, request: Request, payload: ApprovalActionRequest, decision: str) -> Dict[str, Any]:
    invoice = await data.find_invoice(invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found.")
    actor = await _actor_name(request)
    now = data.now_iso()

    approval = dict(invoice.get("approval") or {})
    if payload.comment:
        approval["comments"] = [
            *(approval.get("comments") or []),
            {"author": actor, "text": payload.comment, "at": now},
        ]
    approval["status"] = decision
    approval["decidedAt"] = now
    status = {"approved": "approved", "rejected": "rejected", "changes_requested": "pending_approval"}[decision]
    await data.patch_invoice(
        invoice["id"],
        {"approval": approval, "status": status, "processingPhase": "done" if decision == "approved" else invoice.get("processingPhase")},
    )

    number = invoice.get("invoiceNumber")
    comment_suffix = f" — “{payload.comment}”" if payload.comment else ""
    if decision == "approved":
        await data.add_audit_event(
            {
                "actor": actor,
                "action": "Invoice approved",
                "module": "Approval",
                "invoiceId": invoice["id"],
                "description": f"{number} approved by Finance Manager{comment_suffix}.",
                "status": "success",
            }
        )
        await data.add_notification(
            {
                "type": "approved",
                "title": "Invoice approved",
                "description": f"{number} was approved and posted for payment.",
                "module": "Approval",
                "link": f"/invoices/{invoice['id']}",
            }
        )
    elif decision == "rejected":
        await data.add_audit_event(
            {
                "actor": actor,
                "action": "Invoice rejected",
                "module": "Approval",
                "invoiceId": invoice["id"],
                "description": f"{number} rejected{comment_suffix}.",
                "status": "error",
            }
        )
        await data.add_notification(
            {
                "type": "rejected",
                "title": "Invoice rejected",
                "description": f"{number} was rejected during approval review.",
                "module": "Approval",
                "link": f"/invoices/{invoice['id']}",
            }
        )
    else:
        await data.add_audit_event(
            {
                "actor": actor,
                "action": "Requested changes",
                "module": "Approval",
                "invoiceId": invoice["id"],
                "description": f"Changes requested on {number} — “{payload.comment}”",
                "status": "warning",
            }
        )
        await data.add_notification(
            {
                "type": "approval",
                "title": "Changes requested",
                "description": f"Changes were requested on {number}.",
                "module": "Approval",
                "link": f"/invoices/{invoice['id']}/approval",
            }
        )
    return await data.find_invoice(invoice["id"]) or {}


@app.post("/api/approvals/{invoice_id}/approve")
async def approve_invoice(invoice_id: str, request: Request, payload: ApprovalActionRequest) -> Dict[str, Any]:
    await _require_user(request)
    return await _decide(invoice_id, request, payload, "approved")


@app.post("/api/approvals/{invoice_id}/reject")
async def reject_invoice(invoice_id: str, request: Request, payload: ApprovalActionRequest) -> Dict[str, Any]:
    await _require_user(request)
    return await _decide(invoice_id, request, payload, "rejected")


@app.post("/api/approvals/{invoice_id}/request-changes")
async def request_changes(invoice_id: str, request: Request, payload: RequestChangesRequest) -> Dict[str, Any]:
    await _require_user(request)
    return await _decide(invoice_id, request, ApprovalActionRequest(comment=payload.comment), "changes_requested")


# --- audit / notifications -----------------------------------------------------------


@app.get("/api/audit-events")
async def list_audit_events(request: Request) -> List[Dict[str, Any]]:
    await _require_user(request)
    return await data.sorted_audit_events()


@app.post("/api/audit-events")
async def record_client_audit_event(event: Dict[str, Any], request: Request) -> Dict[str, Any]:
    """Client-originated audit events (CSV export, settings actions, …).
    The frontend keeps its optimistic local record and sends it with the same
    id, so refreshing from the server never produces duplicates."""
    await _require_user(request)
    if not event.get("action") or not event.get("description"):
        raise HTTPException(status_code=400, detail="Audit events need an action and description.")
    return await data.add_audit_event(event)


@app.get("/api/notifications")
async def list_notifications(request: Request) -> List[Dict[str, Any]]:
    await _require_user(request)
    return await data.sorted_notifications()


@app.post("/api/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, request: Request) -> Dict[str, Any]:
    await _require_user(request)
    store = await data.get_store()
    await store.patch(data.NOTIFICATIONS, notification_id, {"read": True})
    return {"ok": True}


@app.post("/api/notifications/read-all")
async def mark_all_notifications_read(request: Request) -> Dict[str, Any]:
    await _require_user(request)
    store = await data.get_store()
    for notification in await store.list(data.NOTIFICATIONS):
        await store.upsert(data.NOTIFICATIONS, notification["id"], {**notification, "read": True})
    return {"ok": True}


# --- users & teams ------------------------------------------------------------------------


@app.get("/api/users")
async def list_users(request: Request) -> List[Dict[str, Any]]:
    await _require_user(request)
    store = await data.get_store()
    return await store.list(USERS)


@app.get("/api/teams")
async def list_teams(request: Request) -> List[Dict[str, Any]]:
    await _require_user(request)
    store = await data.get_store()
    return await store.list(TEAMS)


@app.post("/api/users/invite")
async def invite_user(payload: InviteRequest, request: Request) -> Dict[str, Any]:
    await _require_user(request)
    actor = await _actor_name(request)
    user_id = f"usr_{ids.session_token()[:10]}"
    initials = "".join(part[0] for part in payload.name.strip().split()[:2]).upper()
    user = {
        "id": user_id,
        "name": payload.name.strip(),
        "email": payload.email,
        "role": payload.role,
        "team": payload.team,
        "status": "invited",
        "joinedAt": data.now_iso(),
        "lastActive": "—",
        "reportsTo": actor,
        "twoFactorEnabled": False,
        "lastLogin": "—",
        "avatarInitials": initials,
    }
    store = await data.get_store()
    await store.upsert(USERS, user_id, user)
    await data.add_audit_event(
        {
            "actor": actor,
            "action": "User invited",
            "module": "User",
            "description": f"New user '{user['name']}' invited to {user['team']} with role {user['role']}.",
            "status": "info",
        }
    )
    await data.add_notification(
        {
            "type": "user",
            "title": "New user added",
            "description": f"{user['name']} was invited to {user['team']} with role {user['role']}.",
            "module": "Users & Teams",
            "link": "/users-teams",
        }
    )
    return user


@app.post("/api/users/{user_id}/deactivate")
async def deactivate_user(user_id: str, request: Request) -> Dict[str, Any]:
    await _require_user(request)
    store = await data.get_store()
    user = await store.get(USERS, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    actor = await _actor_name(request)
    await store.patch(USERS, user_id, {"status": "inactive"})
    await data.add_audit_event(
        {
            "actor": actor,
            "action": "User deactivated",
            "module": "User",
            "description": f"User '{user['name']}' deactivated.",
            "status": "warning",
        }
    )
    return {"ok": True}


@app.post("/api/teams")
async def create_team(payload: CreateTeamRequest, request: Request) -> Dict[str, Any]:
    await _require_user(request)
    actor = await _actor_name(request)
    team_id = f"team_{ids.session_token()[:10]}"
    team = {
        "id": team_id,
        "name": payload.name.strip(),
        "description": payload.description.strip(),
        "members": 0,
        "createdAt": data.now_iso(),
    }
    store = await data.get_store()
    await store.upsert(TEAMS, team_id, team)
    await data.add_audit_event(
        {
            "actor": actor,
            "action": "Team created",
            "module": "User",
            "description": f"Team '{team['name']}' created.",
            "status": "info",
        }
    )
    return team


# --- settings / integrations --------------------------------------------------------------


@app.get("/api/settings")
async def get_settings(request: Request) -> Dict[str, Any]:
    await _require_user(request)
    store = await data.get_store()
    return await store.get(APP_STATE, "settings") or {}


@app.put("/api/settings")
async def save_settings(payload: Dict[str, Any], request: Request) -> Dict[str, Any]:
    await _require_user(request)
    store = await data.get_store()
    await store.upsert(APP_STATE, "settings", payload)
    await data.add_audit_event(
        {
            "actor": await _actor_name(request),
            "action": "Settings updated",
            "module": "System",
            "description": "System configuration settings were updated.",
            "status": "info",
        }
    )
    return payload


@app.get("/api/preferences")
async def get_preferences(request: Request) -> Dict[str, Any]:
    await _require_user(request)
    store = await data.get_store()
    return await store.get(APP_STATE, "preferences") or {}


@app.put("/api/preferences")
async def save_preferences(payload: Dict[str, Any], request: Request) -> Dict[str, Any]:
    await _require_user(request)
    store = await data.get_store()
    await store.upsert(APP_STATE, "preferences", payload)
    return payload


@app.get("/api/integrations")
async def list_integrations(request: Request) -> List[Dict[str, Any]]:
    await _require_user(request)
    store = await data.get_store()
    return await store.list(INTEGRATIONS)


@app.post("/api/integrations/{integration_id}/connect")
async def connect_integration(integration_id: str, request: Request) -> Dict[str, Any]:
    await _require_user(request)
    store = await data.get_store()
    integration = await store.get(INTEGRATIONS, integration_id)
    if not integration:
        raise HTTPException(status_code=404, detail="Integration not found.")
    actor = await _actor_name(request)
    await store.patch(INTEGRATIONS, integration_id, {"status": "connected", "lastSync": data.now_iso()})
    await data.add_audit_event(
        {
            "actor": actor,
            "action": "Integration connected",
            "module": "Integration",
            "description": f"{integration['name']} connected.",
            "status": "success",
        }
    )
    await data.add_notification(
        {
            "type": "integration",
            "title": "Integration connected",
            "description": f"{integration['name']} was connected successfully.",
            "module": "Integrations",
            "link": "/integrations",
        }
    )
    return {"ok": True}


@app.post("/api/integrations/{integration_id}/disconnect")
async def disconnect_integration(integration_id: str, request: Request) -> Dict[str, Any]:
    await _require_user(request)
    store = await data.get_store()
    integration = await store.get(INTEGRATIONS, integration_id)
    if not integration:
        raise HTTPException(status_code=404, detail="Integration not found.")
    actor = await _actor_name(request)
    await store.patch(INTEGRATIONS, integration_id, {"status": "disconnected", "lastSync": None})
    await data.add_audit_event(
        {
            "actor": actor,
            "action": "Integration disconnected",
            "module": "Integration",
            "description": f"{integration['name']} disconnected.",
            "status": "warning",
        }
    )
    await data.add_notification(
        {
            "type": "integration",
            "title": "Integration disconnected",
            "description": f"{integration['name']} was disconnected.",
            "module": "Integrations",
            "link": "/integrations",
        }
    )
    return {"ok": True}


# --- one-shot bootstrap for the frontend ---------------------------------------------------


@app.get("/api/bootstrap")
async def bootstrap(request: Request) -> Dict[str, Any]:
    """Single call the frontend fires after sign-in to populate every store."""
    await _require_user(request)
    store = await data.get_store()
    return {
        "invoices": await data.sorted_invoices(),
        "auditEvents": await data.sorted_audit_events(),
        "notifications": await data.sorted_notifications(),
        "users": await store.list(USERS),
        "teams": await store.list(TEAMS),
        "integrations": await store.list(INTEGRATIONS),
        "settings": await store.get(APP_STATE, "settings") or {},
        "preferences": await store.get(APP_STATE, "preferences") or {},
    }


# --- Workers entrypoint ---------------------------------------------------------------------


from workers import asgi  # noqa: E402

Default = asgi.entrypoint(app)
