"""Invoice extraction — Gemini 3.5 Flash multimodal PDF understanding, with a
deterministic offline fallback so the demo runs with zero credentials.

Resolution order:
  1. Gemini (GEMINI_API_KEY / Vertex AI) — real multimodal PDF extraction.
  2. Heuristic parser (pypdf text + structured-line regexes).
  3. Filename demo-map — the four hackathon demo journeys (last resort; used
     when no PDF bytes exist, e.g. metadata-only uploads).
"""

from __future__ import annotations

import json
import re
from typing import Any, Dict, List, Optional

from .. import config

EXTRACTION_PROMPT = """You are the extraction component of an autonomous invoice-verification agent.
Read the attached invoice PDF and extract its data.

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


def gemini_configured() -> bool:
    return bool(config.GEMINI_API_KEY) or (config.USE_VERTEX_AI and bool(config.GCP_PROJECT))


def _parse_json(raw: str) -> Dict[str, Any]:
    text = raw.strip()
    if text.startswith("```"):
        text = re.sub(r"^```[a-zA-Z]*\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end == -1:
        raise ValueError("no JSON object in model response")
    return json.loads(text[start : end + 1])


def _extract_with_gemini(pdf_bytes: bytes) -> Dict[str, Any]:
    from google import genai
    from google.genai import types

    if config.GEMINI_API_KEY:
        client = genai.Client(api_key=config.GEMINI_API_KEY)
    else:
        client = genai.Client(
            vertexai=True, project=config.GCP_PROJECT, location=config.GCP_LOCATION
        )

    response = client.models.generate_content(
        model=config.GEMINI_MODEL,
        contents=[
            types.Part.from_bytes(data=pdf_bytes, mime_type="application/pdf"),
            EXTRACTION_PROMPT,
        ],
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0,
        ),
    )
    data = _parse_json(response.text or "")
    data["extractionMode"] = "gemini"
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
        "extractionMode": data.get("extractionMode", "gemini"),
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
}


def demo_extraction_for(file_name: str) -> Optional[Dict[str, Any]]:
    match = re.search(r"(\d{4})", file_name or "")
    if not match:
        return None
    return DEMO_INVOICES.get(match.group(1))


def extract_invoice_data(pdf_bytes: Optional[bytes], file_name: str) -> Dict[str, Any]:
    """Full resolution order; raises ExtractionError when nothing can read it."""
    if pdf_bytes and len(pdf_bytes) > 0:
        if gemini_configured():
            try:
                return _extract_with_gemini(pdf_bytes)
            except Exception as exc:
                print(f"[extraction] Gemini failed ({exc}); trying heuristic parser")
        if pdf_bytes[:5] == b"%PDF-":
            try:
                return _extract_with_heuristic(pdf_bytes)
            except ExtractionError:
                raise
            except Exception as exc:
                raise ExtractionError(str(exc)) from exc
        raise ExtractionError("the file is not a readable PDF document")

    demo = demo_extraction_for(file_name)
    if demo:
        return demo
    raise ExtractionError("no PDF content was uploaded and the file is not a known demo invoice")
