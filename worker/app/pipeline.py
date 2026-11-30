"""Verification pipeline — drives one invoice from "processing" to a terminal
state. The Fireworks agent runs the workflow; the scripted tool sequence is
both the offline fallback and the completion guardrail.
"""

from __future__ import annotations

import asyncio

from . import config, data
from .agent import sheriff_agent, tools


async def run_pipeline(invoice_id: str) -> None:
    invoice = await data.find_invoice(invoice_id)
    if not invoice:
        return
    if invoice.get("status") not in {"processing", "queued"}:
        return  # already terminal (e.g. duplicate run)

    # "Invoice Received" completes, then the agent takes over.
    await tools.set_step(invoice["id"], 0, "completed")
    await asyncio.sleep(config.PHASE_DELAY_SECONDS)

    agent_summary = None
    if sheriff_agent.agent_available():
        try:
            agent_summary = await asyncio.wait_for(
                sheriff_agent.run_agent_verification(invoice["id"]),
                timeout=config.AGENT_TIMEOUT_SECONDS,
            )
        except Exception as exc:
            print(f"[pipeline] agent run failed for {invoice_id}: {exc}; using scripted workflow")
    if agent_summary is None:
        await sheriff_agent.scripted_verification(invoice_id)

    await ensure_terminal(invoice_id)


async def ensure_terminal(invoice_id: str) -> None:
    """Guardrail: an invoice must never stay in a non-terminal state."""
    invoice = await data.find_invoice(invoice_id)
    if not invoice:
        return
    phase = invoice.get("processingPhase")
    if phase in {"done", "failed"}:
        return
    if invoice.get("extractedData"):
        result = invoice.get("matchResult")
        if not result:
            await tools.match_and_verify(invoice["id"])
        record = await data.find_invoice(invoice_id) or {}
        result = record.get("matchResult") or {}
        decision = "auto_approve" if result.get("finalStatus") == "completed" else "route_for_approval"
        await tools.record_decision(invoice_id, decision, result.get("summary", ""))
    else:
        await tools._fail_invoice(invoice, "Verification did not complete — no extraction result.")
