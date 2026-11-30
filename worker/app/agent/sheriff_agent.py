"""The Invoice Sheriff agent — function-calling loop over Fireworks AI.

The agent autonomously drives the verification workflow by calling its tools:
extract → find PO → match & verify → record decision. When Fireworks is not
configured (no API key) or a model call fails, the same tool sequence runs
deterministically — and it also acts as the guardrail: if the agent run fails
or times out, the pipeline completes via the scripted sequence, so an invoice
never hangs in "processing".

(The Cloud Run build used a Google ADK `LlmAgent`; ADK's native dependencies
cannot load in the Python Workers runtime, so the same instruction + tool
contract runs as an explicit OpenAI-style function-calling loop against the
Fireworks chat-completions API.)
"""

from __future__ import annotations

import asyncio
import json
from typing import Any, Dict, List

from .. import config, fireworks
from . import extraction, tools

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


def _function_tool(
    name: str, description: str, properties: Dict[str, Any], required: List[str]
) -> Dict[str, Any]:
    return {
        "type": "function",
        "function": {
            "name": name,
            "description": description,
            "parameters": {"type": "object", "properties": properties, "required": required},
        },
    }


TOOLS: List[Dict[str, Any]] = [
    _function_tool(
        "extract_invoice_data",
        "Extracts the uploaded invoice PDF into structured data.",
        {"invoice_id": {"type": "string", "description": "Invoice id or number"}},
        ["invoice_id"],
    ),
    _function_tool(
        "find_purchase_order",
        "Looks up the purchase order referenced by the invoice.",
        {"invoice_id": {"type": "string"}, "po_number": {"type": "string"}},
        ["invoice_id", "po_number"],
    ),
    _function_tool(
        "match_and_verify",
        "Runs the line-item comparison and returns discrepancies, confidence and routing.",
        {"invoice_id": {"type": "string"}},
        ["invoice_id"],
    ),
    _function_tool(
        "record_decision",
        "Records the final verification decision on the invoice and audit trail.",
        {
            "invoice_id": {"type": "string"},
            "decision": {"type": "string", "description": "auto_approve or route_for_approval"},
            "summary": {"type": "string", "description": "One clear sentence for the audit trail"},
        },
        ["invoice_id", "decision", "summary"],
    ),
]

_TOOL_FUNCS = {
    "extract_invoice_data": tools.extract_invoice_data,
    "find_purchase_order": tools.find_purchase_order,
    "match_and_verify": tools.match_and_verify,
    "record_decision": tools.record_decision,
}

# For the /api/health contract of the original build.
ADK_AVAILABLE = False


def agent_available() -> bool:
    return config.AGENT_MODE == "agent" and fireworks.configured()


async def _model_call(messages: List[Dict[str, Any]]) -> Dict[str, Any]:
    return await fireworks.chat_completion(messages, tools=TOOLS)


async def run_agent_verification(invoice_id: str) -> str:
    """Runs the Fireworks agent over the full verification workflow.

    Returns the agent's final summary text. Raises when the run fails; the
    caller falls back to the scripted tool sequence.
    """
    if not agent_available():
        raise RuntimeError("agent unavailable")

    messages: List[Dict[str, Any]] = [
        {"role": "system", "content": AGENT_INSTRUCTION},
        {
            "role": "user",
            "content": (
                f"Verify invoice {invoice_id} end-to-end: extract the uploaded PDF, "
                "look up its purchase order, match and verify the line items, and record "
                "your decision."
            ),
        },
    ]

    for _turn in range(8):  # hard bound: 4 tools + spare rounds
        message = await _model_call(messages)

        tool_calls = message.get("tool_calls") or []
        if not tool_calls:
            summary = str(message.get("content") or "").strip()
            if not summary:
                raise RuntimeError("agent returned no final response")
            return summary

        messages.append(
            {
                "role": "assistant",
                "content": message.get("content") or None,
                "tool_calls": tool_calls,
            }
        )
        for call in tool_calls:
            function = call.get("function") or {}
            name = str(function.get("name") or "")
            raw_arguments = function.get("arguments") or "{}"
            try:
                args = (
                    json.loads(raw_arguments)
                    if isinstance(raw_arguments, str)
                    else dict(raw_arguments)
                )
            except ValueError:
                args = {}
            func = _TOOL_FUNCS.get(name)
            if func is None:
                result = {"ok": False, "error": f"unknown tool {name}"}
            else:
                try:
                    result = await func(**args)
                except TypeError:
                    result = await func(*args.values())
            messages.append(
                {
                    "role": "tool",
                    "tool_call_id": str(call.get("id") or name),
                    "content": json.dumps(result, default=str),
                }
            )

    raise RuntimeError("agent did not finish within the turn budget")


async def scripted_verification(invoice_id: str) -> None:
    """Deterministic fallback: the same tools in the same order, with pacing."""
    delay = config.PHASE_DELAY_SECONDS
    step1 = await tools.extract_invoice_data(invoice_id)
    if not step1.get("ok"):
        return
    await asyncio.sleep(delay)
    po_number = (step1.get("extraction") or {}).get("poNumber") or ""
    await tools.find_purchase_order(invoice_id, po_number)
    await asyncio.sleep(delay)
    match = await tools.match_and_verify(invoice_id)
    await asyncio.sleep(delay)
    decision = "auto_approve" if match.get("finalStatus") == "completed" else "route_for_approval"
    await tools.record_decision(invoice_id, decision, match.get("summary", ""))
