"""Agent function tools — the agent's hands.

Each tool performs one real workflow step (Fireworks extraction, D1 PO lookup,
matching, decision recording) and advances the invoice's live processing
timeline, so the UI streams the agent's actual tool executions. They are plain
async functions: the AI function-calling loop invokes them autonomously,
and the deterministic fallback path calls them in the same order.
"""

from __future__ import annotations

from typing import Any, Dict

from .. import config, data, ids, storage
from . import extraction, matching

STEP_LABELS = [
    "Invoice Received",
    "Extracting Invoice Data",
    "Finding Purchase Order",
    "Matching & Verification",
    "Checking Discrepancies",
    "Routing for Approval",
]
# Step index -> processingPhase value.
STEP_PHASES = ["received", "extracting", "po_lookup", "matching", "discrepancy_check", "routing"]


def fresh_steps() -> list:
    return [
        {"id": f"step-{i}", "label": label, "status": "active" if i == 0 else "pending"}
        for i, label in enumerate(STEP_LABELS)
    ]


async def set_step(invoice_id: str, index: int, status: str, detail: str | None = None) -> None:
    def update(steps):
        steps = list(steps or fresh_steps())
        patched = dict(steps[index])
        patched["status"] = status
        if detail:
            patched["detail"] = detail
        steps[index] = patched
        return steps

    invoice = await data.find_invoice(invoice_id)
    if not invoice:
        return
    await data.patch_invoice(invoice["id"], {"processingSteps": update(invoice.get("processingSteps"))})


async def set_phase(invoice_id: str, phase: str) -> None:
    invoice = await data.find_invoice(invoice_id)
    if invoice:
        await data.patch_invoice(invoice["id"], {"processingPhase": phase})


async def _fail_invoice(invoice: Dict[str, Any], detail: str) -> None:
    """Marks the invoice as failed — mirrors the frontend's error-state contract."""
    now = data.now_iso()
    steps = list(invoice.get("processingSteps") or fresh_steps())
    active_index = next(
        (i for i, s in enumerate(steps) if s.get("status") == "active"), 1
    )
    steps[active_index] = {**steps[active_index], "status": "failed", "detail": detail}
    for s in steps[:active_index]:
        s["status"] = "completed"
    await data.patch_invoice(
        invoice["id"],
        {
            "status": "processing_error",
            "processingPhase": "failed",
            "processingSteps": steps,
            "confidenceScore": None,
            "error": {
                "code": "PROC-500",
                "type": "ProcessingError",
                "message": "An unexpected error occurred while processing this invoice.",
                "timestamp": now,
                "referenceId": ids.reference_id("REF"),
            },
        },
    )
    await data.add_audit_event(
        {
            "actor": "Invoice Sheriff AI",
            "action": "Processing failed",
            "module": "Processing",
            "invoiceId": invoice["id"],
            "description": f"Processing error PROC-500 while processing invoice {invoice.get('invoiceNumber')}.",
            "status": "error",
        }
    )
    await data.add_notification(
        {
            "type": "security",
            "title": "Processing error",
            "description": f"{invoice.get('invoiceNumber')} failed during processing. Retry is available.",
            "module": "Invoices",
            "link": f"/invoices/{invoice['id']}",
        }
    )


# --- The tools ----------------------------------------------------------------


async def extract_invoice_data(invoice_id: str) -> dict:
    """Step 1: read the uploaded invoice PDF and extract vendor, line items and
    totals with the Fireworks model. The result is stored on the invoice record."""
    invoice = await data.find_invoice(invoice_id)
    if not invoice:
        return {"ok": False, "error": "invoice not found"}

    await set_step(invoice["id"], 1, "active")
    await set_phase(invoice["id"], "extracting")

    doc = (invoice.get("documents") or [{}])[0]
    pdf_uri = invoice.get("pdfUri")
    pdf_bytes = await storage.load_invoice_pdf(pdf_uri) if pdf_uri else None

    try:
        extracted = await extraction.extract_invoice_data(pdf_bytes, doc.get("name", ""))
    except extraction.ExtractionError as exc:
        await _fail_invoice(invoice, f"Extraction failed — {exc}")
        return {"ok": False, "error": f"extraction failed: {exc}"}

    await data.patch_invoice(
        invoice["id"],
        {
            "vendor": extracted["vendor"],
            "vendorTaxId": extracted.get("vendorTaxId") or "—",
            "poNumber": extracted.get("poNumber"),
            "invoiceDate": extracted.get("invoiceDate") or "—",
            "dueDate": extracted.get("dueDate") or "—",
            "paymentTerms": extracted.get("paymentTerms") or "—",
            "currency": extracted["currency"],
            "subtotal": extracted["subtotal"],
            "taxAmount": extracted["taxAmount"],
            "totalAmount": extracted["totalAmount"],
            "extractedData": extracted,
            "extractionMode": extracted.get("extractionMode"),
        },
    )
    await set_step(invoice["id"], 1, "completed")
    await set_step(invoice["id"], 2, "active")
    await set_phase(invoice["id"], "po_lookup")
    return {
        "ok": True,
        "extraction": {
            "vendor": extracted["vendor"],
            "poNumber": extracted.get("poNumber"),
            "invoiceNumber": extracted.get("invoiceNumber"),
            "totalAmount": extracted["totalAmount"],
            "lineItemCount": len(extracted.get("lineItems") or []),
            "extractionMode": extracted.get("extractionMode"),
            "extractionConfidence": extracted.get("extractionConfidence"),
        },
    }


async def find_purchase_order(invoice_id: str, po_number: str) -> dict:
    """Step 2: look up the purchase order referenced by the invoice in D1."""
    invoice = await data.find_invoice(invoice_id)
    if not invoice:
        return {"ok": False, "error": "invoice not found"}

    store = await data.get_store()
    po = await store.get(data.PURCHASE_ORDERS, po_number) if po_number else None
    if po is not None:
        await data.patch_invoice(invoice["id"], {"poNumber": po_number})
        await set_step(invoice["id"], 2, "completed")
        await set_step(invoice["id"], 3, "active")
        await set_phase(invoice["id"], "matching")
        return {
            "ok": True,
            "found": True,
            "po": {
                "poNumber": po.get("poNumber"),
                "vendor": po.get("vendor"),
                "status": po.get("status"),
                "totalAmount": po.get("totalAmount"),
                "lineItemCount": len(po.get("lineItems") or []),
            },
        }

    await data.patch_invoice(invoice["id"], {"poNumber": po_number or None})
    await set_step(invoice["id"], 2, "completed")
    await set_step(invoice["id"], 3, "active")
    await set_phase(invoice["id"], "matching")
    return {"ok": True, "found": False, "po": None}


async def match_and_verify(invoice_id: str) -> dict:
    """Step 3+4: compare every extracted line item against the purchase order and
    compute discrepancies and an AI confidence score."""
    invoice = await data.find_invoice(invoice_id)
    if not invoice:
        return {"ok": False, "error": "invoice not found"}

    extracted = invoice.get("extractedData") or {}
    if not extracted:
        return {"ok": False, "error": "invoice has not been extracted yet"}
    po_number = invoice.get("poNumber")
    store = await data.get_store()
    po = await store.get(data.PURCHASE_ORDERS, po_number) if po_number else None

    result = matching.match_invoice(extracted, po)
    await data.patch_invoice(
        invoice["id"],
        {
            "lineItems": result["lineItems"],
            "discrepancies": result["discrepancies"],
            "matchResult": result,
        },
    )
    await set_step(invoice["id"], 3, "completed")
    await set_step(invoice["id"], 4, "active")
    await set_phase(invoice["id"], "discrepancy_check")
    await set_step(invoice["id"], 4, "completed")
    await set_step(invoice["id"], 5, "active")
    await set_phase(invoice["id"], "routing")
    return {
        "ok": True,
        "finalStatus": result["finalStatus"],
        "confidenceScore": result["confidenceScore"],
        "discrepancyCount": len(result["discrepancies"]),
        "approval": result["approval"],
        "summary": result["summary"],
    }


async def record_decision(invoice_id: str, decision: str, summary: str) -> dict:
    """Step 5: record the final verification decision. The deterministic engine
    result is authoritative — an approval is rejected when discrepancies exist,
    so the agent cannot auto-approve a mismatched invoice."""
    invoice = await data.find_invoice(invoice_id)
    if not invoice:
        return {"ok": False, "error": "invoice not found"}

    result = invoice.get("matchResult")
    if not result:
        return {"ok": False, "error": "no verification result to decide on"}

    has_issues = bool(result["discrepancies"])
    if has_issues and decision == "auto_approve":
        decision = "route_for_approval"
    if not has_issues and decision == "route_for_approval" and result["finalStatus"] == "completed":
        decision = "auto_approve"

    final_status = result["finalStatus"]
    now = data.now_iso()
    approval = {
        **invoice.get("approval", {}),
        **result["approval"],
        "assignedTo": config.DEMO_USER_NAME if result["approval"]["status"] == "pending" else "—",
        "assignedRole": "Finance Manager",
        "requestedAt": now if result["approval"]["status"] == "pending" else invoice.get("approval", {}).get("requestedAt"),
        "decidedAt": now if result["approval"]["status"] == "approved" else None,
        "comments": invoice.get("approval", {}).get("comments", []),
    }
    await data.patch_invoice(
        invoice["id"],
        {
            "status": final_status,
            "confidenceScore": result["confidenceScore"],
            "approval": approval,
            "agentSummary": summary or result["summary"],
            "processingPhase": "done",
        },
    )
    steps = list(invoice.get("processingSteps") or fresh_steps())
    for step in steps:
        step["status"] = "completed"
    await data.patch_invoice(invoice["id"], {"processingSteps": steps})

    await _emit_result_events(invoice, result, decision)
    return {"ok": True, "decision": decision, "status": final_status}


async def _emit_result_events(invoice: Dict[str, Any], result: Dict[str, Any], decision: str) -> None:
    """Audit + notifications for the verification outcome (mirrors the UI contract)."""
    number = invoice.get("invoiceNumber")
    inv_id = invoice["id"]
    first_type = (result["discrepancies"][0]["type"] if result["discrepancies"] else None)

    if result["finalStatus"] == "completed":
        await data.add_audit_event(
            {
                "actor": "Invoice Sheriff AI",
                "action": "Invoice verified",
                "module": "Invoice",
                "invoiceId": inv_id,
                "description": f"Invoice {number} matched purchase order {invoice.get('poNumber') or '—'} — no discrepancies found.",
                "status": "success",
            }
        )
        await data.add_notification(
            {
                "type": "verified",
                "title": "Invoice verified",
                "description": f"{number} matched {invoice.get('poNumber') or 'the purchase order'} — no discrepancies found.",
                "module": "Invoices",
                "link": f"/invoices/{inv_id}",
            }
        )
        return

    if result["finalStatus"] == "missing_po":
        await data.add_audit_event(
            {
                "actor": "Invoice Sheriff AI",
                "action": "Purchase order not found",
                "module": "Processing",
                "invoiceId": inv_id,
                "description": f"No matching purchase order found for invoice {number}.",
                "status": "warning",
            }
        )
        await data.add_notification(
            {
                "type": "approval",
                "title": "Purchase order not found",
                "description": f"{number} has no matching purchase order.",
                "module": "Invoices",
                "link": f"/invoices/{inv_id}",
            }
        )
    else:
        action = {
            "price": "Price mismatch detected",
            "quantity": "Quantity mismatch detected",
        }.get(first_type, "Discrepancy detected")
        await data.add_audit_event(
            {
                "actor": "Invoice Sheriff AI",
                "action": action,
                "module": "Processing",
                "invoiceId": inv_id,
                "description": result["discrepancies"][0]["description"],
                "status": "warning",
            }
        )
    await data.add_audit_event(
        {
            "actor": "Invoice Sheriff AI",
            "action": "Approval requested",
            "module": "Approval",
            "invoiceId": inv_id,
            "description": f"{number} routed for approval — {result['approval'].get('reason', 'verification issue')}.",
            "status": "warning",
        }
    )
    await data.add_notification(
        {
            "type": "approval",
            "title": "Invoice requires approval",
            "description": f"{number} needs your approval — {result['approval'].get('reason', 'a discrepancy was detected').lower()}.",
            "module": "Approval",
            "link": f"/invoices/{inv_id}/approval",
        }
    )
