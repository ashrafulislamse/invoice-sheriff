"""Invoice extraction — Fireworks AI (GLM 5.3 Flash) over the PDF's extracted
text, with the same deterministic fallback chain as the Cloud Run build:

  1. Fireworks chat model — structured JSON extraction from the pypdf text.
  2. Heuristic parser (pypdf text + structured-line regexes).
  3. Filename demo-map — the four demo journeys (last resort; used when no
     PDF bytes exist, e.g. metadata-only uploads).

Fireworks vision models take page images (their PDF inlining is deprecated)
and images cannot be rendered inside the Pyodide worker, so the model reads
the PDF's text layer instead.
"""

from __future__ import annotations

import asyncio
import json
import re
from typing import Any, Dict, List, Optional

from .. import fireworks

EXTRACTION_PROMPT = """You are the extraction component of an autonomous invoice-verification agent.
Below is the text extracted from an invoice PDF (it may contain layout artifacts).
Read it and extract the invoice data.

Return ONLY a JSON object with exactly these keys:
{
  "invoiceNumber": string or null,
  "vendor": string,
  "vendorTaxId": string or null,
  "poNumber": string or null (the purchase-order reference printed on the invoice; null if absent),
  "invoiceDate": string (YYYY-MM-DD if possible),
  "dueDate": string or null,
  "paymentTerms": string or null,
  "currency": string (ISO code, e.g. MYR),
  "lineItems": [
    {"description": string, "itemCode": string or "", "quantity": number,
     "unitPrice": number, "amount": number}
  ],
  "subtotal": number,
  "taxAmount": number,
  "totalAmount": number,
  "extractionConfidence": number  // 0-100, how certain you are of this extraction
}
Rules:
- Use null for anything not present on the invoice. Never invent data.
- Amounts are numbers without currency symbols or thousands separators.
- quantity/unitPrice may be null when the line only states an amount."""


class ExtractionError(Exception):
    """Raised when the PDF cannot be read by any extractor."""


def fireworks_configured() -> bool:
    return fireworks.configured()


def _parse_json(raw: str) -> Dict[str, Any]:
    text = raw.strip()
    if text.startswith("```"):
        text = re.sub(r"^```[a-zA-Z]*\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end == -1:
        raise ValueError("no JSON object in model response")
    return json.loads(text[start : end + 1])


def _pdf_text(pdf_bytes: bytes) -> str:
    from pypdf import PdfReader
    import io

    reader = PdfReader(io.BytesIO(pdf_bytes))
    return "\n".join((page.extract_text() or "") for page in reader.pages).strip()


async def _extract_with_fireworks(pdf_bytes: bytes) -> Dict[str, Any]:
    text = _pdf_text(pdf_bytes)
    if not text:
        raise ExtractionError(
            "the PDF has no extractable text (a scanned image without a text layer?)"
        )
    prompt = (
        f"{EXTRACTION_PROMPT}\n\n--- INVOICE TEXT (extracted from the PDF) ---\n"
        f"{text[:60000]}"
    )
    messages = [{"role": "user", "content": prompt}]
    try:
        message = await fireworks.chat_completion(
            messages, response_format={"type": "json_object"}
        )
    except fireworks.FireworksError as exc:
        if exc.status not in (400, 422):
            raise
        # JSON mode rejected for this model/endpoint — retry with plain
        # instructions (the prompt already demands a bare JSON object).
        message = await fireworks.chat_completion(messages)
    data = _parse_json(str(message.get("content") or ""))
    data["extractionMode"] = "fireworks"
    return _normalize(data)


def _extract_with_heuristic(pdf_bytes: bytes) -> Dict[str, Any]:
    try:
        from pypdf import PdfReader
        import io

        reader = PdfReader(io.BytesIO(pdf_bytes))
        text = "\n".join((page.extract_text() or "") for page in reader.pages)
    except Exception as exc:
        raise ExtractionError(f"PDF could not be read: {exc}") from exc

    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]

    def field(pattern: str) -> Optional[str]:
        for ln in lines:
            m = re.search(pattern, ln, re.IGNORECASE)
            if m:
                return m.group(1).strip()
        return None

    invoice_number = field(r"Invoice Number:\s*([A-Za-z0-9][A-Za-z0-9/-]*)")
    po_number = field(r"PO Number:\s*([A-Za-z0-9][A-Za-z0-9/-]*)")
    if po_number and po_number.upper() in {"N/A", "NONE", "-"}:
        po_number = None
    vendor = None
    for ln in lines:
        if re.match(r"^[A-Za-z0-9][^:]*$", ln) and not ln.upper().startswith(("INVOICE", "PO ")):
            vendor = ln
            break

    item_rows: List[Dict[str, Any]] = []
    for ln in lines:
        m = re.match(
            r"^ITEM\|\s*([^|]+)\|\s*([^|]+)\|\s*(\d+)\s*\|\s*([\d.,]+)\s*\|\s*([\d.,]+)",
            ln,
        )
        if not m:
            m = re.match(
                r"^([A-Z0-9][A-Z0-9._-]{2,})\s*\|\s*([^|]+)\|\s*(\d+)\s*\|\s*([\d.,]+)\s*\|\s*([\d.,]+)",
                ln,
            )
        if m:
            code, desc, qty, price, amount = (g.strip() for g in m.groups())
            item_rows.append(
                {
                    "description": desc,
                    "itemCode": code,
                    "quantity": int(qty),
                    "unitPrice": _num(price),
                    "amount": _num(amount),
                }
            )

    subtotal = _num(field(r"Subtotal:\s*([\d.,]+)") or "")
    tax = _num(field(r"(?:Tax|SST)(?: Amount)?:\s*([\d.,]+)") or "")
    total = _num(field(r"Total:\s*([\d.,]+)") or "")
    if item_rows and subtotal == 0:
        subtotal = sum(i["amount"] for i in item_rows)
    if total == 0:
        total = subtotal + tax

    if not item_rows and total == 0:
        raise ExtractionError("no invoice data could be parsed from the PDF text")

    data = {
        "invoiceNumber": invoice_number,
        "vendor": vendor or "Unknown Vendor",
        "vendorTaxId": field(r"(?:Vendor )?Tax ID:\s*([A-Za-z0-9]+)"),
        "poNumber": po_number,
        "invoiceDate": field(r"Invoice Date:\s*([0-9]{4}-[0-9]{2}-[0-9]{2})"),
        "dueDate": field(r"Due Date:\s*([0-9]{4}-[0-9]{2}-[0-9]{2})"),
        "paymentTerms": field(r"Payment Terms:\s*(.+)"),
        "currency": field(r"Currency:\s*([A-Z]{3})") or "MYR",
        "lineItems": item_rows,
        "subtotal": subtotal,
        "taxAmount": tax,
        "totalAmount": total,
        "extractionConfidence": 90.0,
        "extractionMode": "heuristic",
    }
    return _normalize(data)


def _num(text: str) -> float:
    if not text:
        return 0.0
    try:
        return float(text.replace(",", ""))
    except ValueError:
        return 0.0


def _normalize(data: Dict[str, Any]) -> Dict[str, Any]:
    items: List[Dict[str, Any]] = []
    for raw in data.get("lineItems") or []:
        qty = raw.get("quantity")
        price = raw.get("unitPrice")
        amount = raw.get("amount")
        if amount is None and isinstance(qty, (int, float)) and isinstance(price, (int, float)):
            amount = round(qty * price, 2)
        if amount is None:
            amount = 0.0
        items.append(
            {
                "description": str(raw.get("description") or "").strip() or "Unnamed item",
                "itemCode": str(raw.get("itemCode") or "").strip(),
                "quantity": qty if isinstance(qty, (int, float)) else None,
                "unitPrice": price if isinstance(price, (int, float)) else None,
                "amount": float(amount),
            }
        )
    subtotal = data.get("subtotal")
    if not isinstance(subtotal, (int, float)):
        subtotal = round(sum(i["amount"] for i in items), 2)
    tax = data.get("taxAmount")
    tax = tax if isinstance(tax, (int, float)) else 0.0
    total = data.get("totalAmount")
    if not isinstance(total, (int, float)):
        total = round(float(subtotal) + float(tax), 2)

    confidence = data.get("extractionConfidence")
    if not isinstance(confidence, (int, float)) or not 0 <= confidence <= 100:
        confidence = 92.0

    po = data.get("poNumber")
    po = str(po).strip() if po else None

    return {
        "invoiceNumber": data.get("invoiceNumber") or None,
        "vendor": str(data.get("vendor") or "Unknown Vendor").strip(),
        "vendorTaxId": data.get("vendorTaxId") or None,
        "poNumber": po,
        "invoiceDate": data.get("invoiceDate") or None,
        "dueDate": data.get("dueDate") or None,
        "paymentTerms": data.get("paymentTerms") or None,
        "currency": str(data.get("currency") or "MYR").upper()[:3],
        "lineItems": items,
        "subtotal": float(subtotal),
        "taxAmount": float(tax),
        "totalAmount": float(total),
        "extractionConfidence": float(confidence),
        "extractionMode": data.get("extractionMode", "fireworks"),
    }


# --- Filename demo-map (last-resort for the four demo journeys) --------------

DEMO_INVOICES: Dict[str, Dict[str, Any]] = {
    "1022": {
        "invoiceNumber": "INV-1022", "vendor": "XYZ Technologies",
        "vendorTaxId": "201901234560", "poNumber": "PO-5002",
        "invoiceDate": "2026-08-19", "dueDate": "2026-09-18", "paymentTerms": "Net 30",
        "currency": "MYR", "subtotal": 12400, "taxAmount": 0, "totalAmount": 12400,
        "extractionConfidence": 99.3, "extractionMode": "demo",
        "lineItems": [
            {"description": "Cisco Catalyst 9200L Switch", "itemCode": "HWR-C9200L-24P",
             "quantity": 2, "unitPrice": 4800, "amount": 9600},
            {"description": "10G SFP+ Transceiver Modules", "itemCode": "NET-SFP10G",
             "quantity": 4, "unitPrice": 700, "amount": 2800},
        ],
    },
    "1023": {
        "invoiceNumber": "INV-1023", "vendor": "ABC Supplies",
        "vendorTaxId": "202001012345", "poNumber": "PO-5001",
        "invoiceDate": "2026-08-20", "dueDate": "2026-09-19", "paymentTerms": "Net 30",
        "currency": "MYR", "subtotal": 35000, "taxAmount": 0, "totalAmount": 35000,
        "extractionConfidence": 98.6, "extractionMode": "demo",
        "lineItems": [
            {"description": "Laptop Dell Latitude 5440", "itemCode": "DL-5440-I7",
             "quantity": 10, "unitPrice": 3500, "amount": 35000},
        ],
    },
    "1047": {
        "invoiceNumber": "INV-1047", "vendor": "Global Tech Solutions Sdn. Bhd.",
        "vendorTaxId": "201701223344", "poNumber": "PO-5099",
        "invoiceDate": "2026-08-18", "dueDate": "2026-09-17", "paymentTerms": "Net 30",
        "currency": "MYR", "subtotal": 8600, "taxAmount": 688, "totalAmount": 9288,
        "extractionConfidence": 42, "extractionMode": "demo",
        "lineItems": [
            {"description": "Cloud Migration Consulting", "itemCode": "CNS-CLOUD",
             "quantity": 1, "unitPrice": 6000, "amount": 6000},
            {"description": "Data Centre Setup", "itemCode": "CNS-DC01",
             "quantity": 1, "unitPrice": 2600, "amount": 2600},
        ],
    },
    "1053": {
        "invoiceNumber": "INV-1053", "vendor": "Summit Office Solutions",
        "vendorTaxId": "202201889900", "poNumber": "PO-5053",
        "invoiceDate": "2026-08-24", "dueDate": "2026-09-23", "paymentTerms": "Net 30",
        "currency": "MYR", "subtotal": 0, "taxAmount": 0, "totalAmount": 0,
        "extractionConfidence": 0, "extractionMode": "demo",
        "lineItems": [],
    },
    "1054": {
        "invoiceNumber": "INV-1054", "vendor": "XYZ Technologies",
        "vendorTaxId": "201901234560", "poNumber": "PO-5002",
        "invoiceDate": "2026-08-27", "dueDate": "2026-09-26", "paymentTerms": "Net 30",
        "currency": "MYR", "subtotal": 12400, "taxAmount": 0, "totalAmount": 12400,
        "extractionConfidence": 99.1, "extractionMode": "demo",
        "lineItems": [
            {"description": "Cisco Catalyst 9200L Switch", "itemCode": "HWR-C9200L-24P",
             "quantity": 2, "unitPrice": 4800, "amount": 9600},
            {"description": "10G SFP+ Transceiver Modules", "itemCode": "NET-SFP10G",
             "quantity": 4, "unitPrice": 700, "amount": 2800},
        ],
    },
    "1055": {
        "invoiceNumber": "INV-1055", "vendor": "Singapore Cloud Pte. Ltd.",
        "vendorTaxId": "201812345K", "poNumber": "PO-5010",
        "invoiceDate": "2026-08-27", "dueDate": "2026-09-26", "paymentTerms": "Net 30",
        "currency": "USD", "subtotal": 3000, "taxAmount": 0, "totalAmount": 3000,
        "extractionConfidence": 98.8, "extractionMode": "demo",
        "lineItems": [
            {"description": "Managed Cloud Rental - Zone 2", "itemCode": "CLD-RNT2",
             "quantity": 3, "unitPrice": 900, "amount": 2700},
            {"description": "Automated Backups - Standard", "itemCode": "BKP-STD",
             "quantity": 1, "unitPrice": 300, "amount": 300},
        ],
    },
    "1056": {
        "invoiceNumber": "INV-1056", "vendor": "Euro Logistik GmbH",
        "vendorTaxId": "DE812345678", "poNumber": "PO-5011",
        "invoiceDate": "2026-08-27", "dueDate": "2026-09-26", "paymentTerms": "Net 30",
        "currency": "EUR", "subtotal": 3050, "taxAmount": 0, "totalAmount": 3050,
        "extractionConfidence": 97.9, "extractionMode": "demo",
        "lineItems": [
            {"description": "Sea Freight Port Klang - Hamburg", "itemCode": "FRT-HAMB",
             "quantity": 1, "unitPrice": 3050, "amount": 3050},
        ],
    },
    "1057": {
        "invoiceNumber": "INV-1057", "vendor": "Unknown Vendor (scanned image)",
        "vendorTaxId": None, "poNumber": None,
        "invoiceDate": None, "dueDate": None, "paymentTerms": None,
        "currency": "MYR", "subtotal": 0, "taxAmount": 0, "totalAmount": 0,
        "extractionConfidence": 0, "extractionMode": "demo",
        "lineItems": [],
    },
    "1058": {
        "invoiceNumber": "INV-1058", "vendor": "Teknologi Gemilang Sdn. Bhd.",
        "vendorTaxId": "202312998877", "poNumber": "PO-5005",
        "invoiceDate": "2026-08-28", "dueDate": "2026-09-27", "paymentTerms": "Net 30",
        "currency": "MYR", "subtotal": 7690, "taxAmount": 0, "totalAmount": 7690,
        "extractionConfidence": 96.4, "extractionMode": "demo",
        "lineItems": [
            {"description": "Kertas A4 Premium (Sebekas) / 高级A4纸", "itemCode": "PP-A4C",
             "quantity": 40, "unitPrice": 88, "amount": 3520},
            {"description": "Toner Hitam Kekal / 黑色碳粉", "itemCode": "TN-BLKH",
             "quantity": 12, "unitPrice": 320, "amount": 3840},
            {"description": "Pengapit Berat / 重型订书机", "itemCode": "ST-HD01",
             "quantity": 6, "unitPrice": 55, "amount": 330},
        ],
    },
}


def demo_extraction_for(file_name: str) -> Optional[Dict[str, Any]]:
    match = re.search(r"(\d{4})", file_name or "")
    if not match:
        return None
    return DEMO_INVOICES.get(match.group(1))


async def extract_invoice_data(pdf_bytes: Optional[bytes], file_name: str) -> Dict[str, Any]:
    """Full resolution order; raises ExtractionError when nothing can read it."""
    if pdf_bytes and len(pdf_bytes) > 0:
        if pdf_bytes[:5] != b"%PDF-":
            # Not even a PDF header (corrupt upload) — no extractor can read it,
            # and feeding the garbage to the model would just burn seconds.
            raise ExtractionError("the file is not a readable PDF document")
        if fireworks_configured():
            try:
                return await asyncio.wait_for(_extract_with_fireworks(pdf_bytes), timeout=45)
            except Exception as exc:
                print(f"[extraction] Fireworks failed ({exc}); trying heuristic parser")
        try:
            return _extract_with_heuristic(pdf_bytes)
        except ExtractionError:
            raise
        except Exception as exc:
            raise ExtractionError(str(exc)) from exc

    demo = demo_extraction_for(file_name)
    if demo:
        return demo
    raise ExtractionError("no PDF content was uploaded and the file is not a known demo invoice")
