"""Deterministic matching engine — the auditable core of verification.

Compares extracted invoice line items against a purchase-order record and
produces the line-item match table, discrepancies, an AI confidence score and
the routing decision. The Gemini agent reasons over these results; it cannot
override them (record_decision rejects approvals when discrepancies exist).
"""

from __future__ import annotations

from difflib import SequenceMatcher
from typing import Any, Dict, List, Optional

from .. import config


def _similarity(a: str, b: str) -> float:
    return SequenceMatcher(None, a.lower().strip(), b.lower().strip()).ratio()


def _fmt_amount(value: float, currency: str = "MYR") -> str:
    return f"{currency} {value:,.2f}"


def _find_po_line(item: Dict[str, Any], po_lines: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    code = (item.get("itemCode") or "").strip()
    if code:
        for line in po_lines:
            if (line.get("itemCode") or "").strip() == code:
                return line
    desc = item.get("description") or ""
    best, best_score = None, 0.0
    for line in po_lines:
        score = _similarity(desc, line.get("description") or "")
        if score > best_score:
            best, best_score = line, score
    return best if best_score >= 0.6 else None


def _price_discrepancy(item, po_price, inv_price, qty, currency, severity) -> Dict[str, Any]:
    return {
        "type": "price",
        "description": f"Unit price on “{item['description']}” exceeds the purchase order price.",
        "expectedValue": _fmt_amount(po_price, currency),
        "actualValue": _fmt_amount(inv_price, currency),
        "difference": _fmt_amount(abs(inv_price - po_price) * qty, currency),
        "severity": severity,
    }


def _qty_discrepancy(item, po_qty, inv_qty, currency, severity) -> Dict[str, Any]:
    return {
        "type": "quantity",
        "description": f"Invoiced quantity for “{item['description']}” differs from the purchase order.",
        "expectedValue": f"{po_qty} units",
        "actualValue": f"{inv_qty} units",
        "difference": f"{abs(inv_qty - po_qty)} units",
        "severity": severity,
    }


def match_invoice(extracted: Dict[str, Any], po: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    """Returns {lineItems, discrepancies, confidenceScore, finalStatus, approval, summary}."""
    currency = extracted.get("currency") or "MYR"
    po_lines: List[Dict[str, Any]] = (po or {}).get("lineItems") or []
    discrepancies: List[Dict[str, Any]] = []
    result_lines: List[Dict[str, Any]] = []

    if po is None:
        for index, item in enumerate(extracted.get("lineItems") or [], start=1):
            result_lines.append(
                {
                    "id": f"li-{index}",
                    "description": item["description"],
                    "itemCode": item.get("itemCode") or "",
                    "poQuantity": 0,
                    "invoiceQuantity": item.get("quantity") or 0,
                    "poUnitPrice": 0,
                    "invoiceUnitPrice": item.get("unitPrice") or 0,
                    "poAmount": 0,
                    "invoiceAmount": item["amount"],
                    "matchStatus": "not_in_po",
                    "discrepancy": "No PO record — cannot verify",
                }
            )
        discrepancies.append(
            {
                "type": "missing_po",
                "description": "No matching purchase order was found for this invoice.",
                "expectedValue": "PO required",
                "actualValue": "Not found",
                "difference": _fmt_amount(extracted.get("totalAmount") or 0, currency),
                "severity": "critical",
            }
        )
        return {
            "lineItems": result_lines,
            "discrepancies": discrepancies,
            "confidenceScore": 42,
            "finalStatus": "missing_po",
            "approval": {
                "status": "pending",
                "reason": "No Purchase Order found",
                "priority": "high",
            },
            "summary": "No purchase order was found for this invoice; manual review is required.",
        }

    for index, item in enumerate(extracted.get("lineItems") or [], start=1):
        po_line = _find_po_line(item, po_lines)
        inv_qty = item.get("quantity") or 0
        inv_price = item.get("unitPrice") or 0
        inv_amount = item["amount"]
        if po_line is None:
            discrepancies.append(
                {
                    "type": "other",
                    "description": f"Line item “{item['description']}” is not in purchase order {po.get('poNumber')}.",
                    "expectedValue": "—",
                    "actualValue": _fmt_amount(inv_amount, currency),
                    "difference": _fmt_amount(inv_amount, currency),
                    "severity": "high",
                }
            )
            result_lines.append(
                {
                    "id": f"li-{index}",
                    "description": item["description"],
                    "itemCode": item.get("itemCode") or "",
                    "poQuantity": 0,
                    "invoiceQuantity": inv_qty,
                    "poUnitPrice": 0,
                    "invoiceUnitPrice": inv_price,
                    "poAmount": 0,
                    "invoiceAmount": inv_amount,
                    "matchStatus": "not_in_po",
                    "discrepancy": "Item not present in the purchase order",
                }
            )
            continue

        po_qty = po_line.get("quantity") or 0
        po_price = po_line.get("unitPrice") or 0
        po_amount = round(po_qty * po_price, 2)
        match_status, line_disc = "matched", None

        if inv_price != po_price:
            diff_pct = abs(inv_price - po_price) / po_price if po_price else 1
            severity = "high" if diff_pct >= 0.10 else "medium"
            discrepancies.append(
                _price_discrepancy(item, po_price, inv_price, inv_qty, currency, severity)
            )
            match_status = "price_mismatch"
            line_disc = f"Price mismatch — {_fmt_amount(inv_price - po_price, currency)} over PO unit price"
        elif inv_qty != po_qty:
            severity = "medium" if abs(inv_qty - po_qty) <= max(1, po_qty * 0.5) else "high"
            discrepancies.append(_qty_discrepancy(item, po_qty, inv_qty, currency, severity))
            match_status = "quantity_mismatch"
            line_disc = "Invoiced quantity differs from the purchase order"

        result_lines.append(
            {
                "id": f"li-{index}",
                "description": item["description"],
                "itemCode": item.get("itemCode") or po_line.get("itemCode") or "",
                "poQuantity": po_qty,
                "invoiceQuantity": inv_qty,
                "poUnitPrice": po_price,
                "invoiceUnitPrice": inv_price,
                "poAmount": po_amount,
                "invoiceAmount": inv_amount,
                "matchStatus": match_status,
                "discrepancy": line_disc,
            }
        )

    # Totals check
    po_total = po.get("totalAmount") or round(
        sum(l.get("quantity", 0) * l.get("unitPrice", 0) for l in po_lines), 2
    )
    inv_total = extracted.get("totalAmount") or 0
    if po_total and inv_total and inv_total != po_total:
        diff = inv_total - po_total
        pct = abs(diff) / po_total
        discrepancies.append(
            {
                "type": "total",
                "description": "Invoice total differs from the purchase order total.",
                "expectedValue": _fmt_amount(po_total, currency),
                "actualValue": _fmt_amount(inv_total, currency),
                "difference": _fmt_amount(diff, currency),
                "severity": "high" if pct >= 0.10 else "medium",
            }
        )

    return _finish(extracted, result_lines, discrepancies)


def _finish(
    extracted: Dict[str, Any],
    result_lines: List[Dict[str, Any]],
    discrepancies: List[Dict[str, Any]],
) -> Dict[str, Any]:
    confidence = 99.3
    for disc in discrepancies:
        if disc["severity"] == "critical":
            confidence -= 25
        elif disc["severity"] == "high":
            confidence -= 8
        elif disc["severity"] == "medium":
            confidence -= 4
        else:
            confidence -= 1.5
    extraction_confidence = extracted.get("extractionConfidence") or 0
    if extraction_confidence:
        confidence = min(confidence, float(extraction_confidence))
    confidence = round(max(confidence, 5), 1)

    if discrepancies:
        severities = {d["severity"] for d in discrepancies}
        priority = "high" if severities & {"high", "critical"} else "medium"
        first = discrepancies[0]
        return {
            "lineItems": result_lines,
            "discrepancies": discrepancies,
            "confidenceScore": confidence,
            "finalStatus": "mismatch",
            "approval": {
                "status": "pending",
                "reason": first["description"],
                "priority": priority,
            },
            "summary": (
                f"{len(discrepancies)} discrepanc"
                f"{'y' if len(discrepancies) == 1 else 'ies'} detected — routed for human "
                f"approval. First: {first['description']}"
            ),
        }

    if confidence < config.CONFIDENCE_THRESHOLD:
        return {
            "lineItems": result_lines,
            "discrepancies": discrepancies,
            "confidenceScore": confidence,
            "finalStatus": "pending_approval",
            "approval": {
                "status": "pending",
                "reason": (
                    f"AI confidence {confidence}% is below the "
                    f"{config.CONFIDENCE_THRESHOLD:.0f}% threshold — manual review required"
                ),
                "priority": "medium",
            },
            "summary": (
                f"No discrepancies, but extraction confidence ({confidence}%) is below "
                "threshold; routed for review."
            ),
        }

    return {
        "lineItems": result_lines,
        "discrepancies": discrepancies,
        "confidenceScore": confidence,
        "finalStatus": "completed",
        "approval": {
            "status": "approved",
            "reason": "No approval required — invoice matched the purchase order",
            "priority": "low",
        },
        "summary": "All line items matched the purchase order — auto-approved.",
    }
