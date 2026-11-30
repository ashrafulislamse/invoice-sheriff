"""The Invoice Sheriff agent — Google ADK LlmAgent powered by Gemini.

The agent autonomously drives the verification workflow by calling its tools:
extract → find PO → match & verify → record decision. When Gemini is not
configured (local demo without credentials) the same tool sequence runs
deterministically — and it also acts as the guardrail: if the agent run fails
or times out, the pipeline completes via the scripted sequence, so an invoice
never hangs in "processing".
"""

from __future__ import annotations

import asyncio
import uuid
from typing import Optional

from .. import config
from . import extraction, tools

try:  # google-adk is optional at runtime — the workflow degrades gracefully.
    from google.adk.agents import LlmAgent
    from google.adk.runners import Runner
    from google.adk.sessions import InMemorySessionService
    from google.genai import types

    ADK_AVAILABLE = True
except ImportError:  # pragma: no cover
    ADK_AVAILABLE = False

AGENT_INSTRUCTION = """You are Invoice Sheriff, an autonomous invoice-verification agent for a finance team.

You verify vendor invoices against purchase orders. For the invoice the user
names, you MUST work through the workflow yourself by calling the tools, in
this order:

1. extract_invoice_data(invoice_id) — reads the uploaded PDF and extracts the
   invoice data. If the result reports ok=false, STOP and reply that
   verification failed and the invoice was marked as a processing error.
2. find_purchase_order(invoice_id, po_number) — po_number comes from step 1's
   result. It may report found=false, which is a valid outcome (missing PO).
3. match_and_verify(invoice_id) — runs the line-item comparison and returns
   discrepancies, the confidence score and the recommended routing.
4. record_decision(invoice_id, decision, summary) — decision MUST be
   "auto_approve" only when discrepancyCount is 0 AND confidenceScore is at
   or above 85. Otherwise decision MUST be "route_for_approval". The summary
   should be one clear sentence for the audit trail.

Rules:
- Always call all four tools (or stop after a failed extraction).
- Never invent invoice data — only report what the tools returned.
- You cannot approve an invoice with discrepancies; the tool enforces this.
"""

_agent: Optional["LlmAgent"] = None


def agent_available() -> bool:
    return ADK_AVAILABLE and extraction.gemini_configured()


def build_agent() -> "LlmAgent":
    global _agent
    if _agent is None:
        _agent = LlmAgent(
            name="invoice_sheriff",
            model=config.GEMINI_MODEL,
            instruction=AGENT_INSTRUCTION,
            description="Autonomous invoice verification: extracts invoices, matches them against purchase orders, and routes discrepancies for approval.",
            tools=[
                tools.extract_invoice_data,
                tools.find_purchase_order,
                tools.match_and_verify,
                tools.record_decision,
            ],
        )
    return _agent


async def run_agent_verification(invoice_id: str) -> str:
    """Runs the Gemini agent over the full verification workflow.

    Returns the agent's final summary text. Raises when the run fails; the
    caller falls back to the scripted tool sequence.
    """
    if not agent_available():
        raise RuntimeError("agent unavailable")

    agent = build_agent()
    session_service = InMemorySessionService()
    runner = Runner(agent=agent, app_name="invoice-sheriff", session_service=session_service)
    session_id = uuid.uuid4().hex
    await session_service.create_session(
        app_name="invoice-sheriff", user_id="finance-team", session_id=session_id
    )

    message = types.Content(
        role="user",
        parts=[
            types.Part(
                text=(
                    f"Verify invoice {invoice_id} end-to-end: extract the uploaded PDF, "
                    "look up its purchase order, match and verify the line items, and record "
                    "your decision."
                )
            )
        ],
    )
    summary = ""
    async for event in runner.run_async(
        user_id="finance-team", session_id=session_id, new_message=message
    ):
        if event.is_final_response() and event.content and event.content.parts:
            summary += "".join(part.text or "" for part in event.content.parts)
    return summary.strip()


async def scripted_verification(invoice_id: str) -> None:
    """Deterministic fallback: the same tools in the same order, with pacing."""
    delay = config.PHASE_DELAY_SECONDS
    step1 = await asyncio.to_thread(tools.extract_invoice_data, invoice_id)
    if not step1.get("ok"):
        return
    await asyncio.sleep(delay)
    po_number = (step1.get("extraction") or {}).get("poNumber") or ""
    await asyncio.to_thread(tools.find_purchase_order, invoice_id, po_number)
    await asyncio.sleep(delay)
    match = await asyncio.to_thread(tools.match_and_verify, invoice_id)
    await asyncio.sleep(delay)
    decision = "auto_approve" if match.get("finalStatus") == "completed" else "route_for_approval"
    await asyncio.to_thread(
        tools.record_decision, invoice_id, decision, match.get("summary", "")
    )
