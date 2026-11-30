"""File storage — R2 bucket for uploaded invoice PDFs.

The Cloud Run build used Cloud Storage (or a local ./uploads dir); here the
R2 `BUCKET` binding takes its place. URIs use `r2://<bucket>/<key>` so the
record in D1 reads the same way `gs://` did on Cloud Run.

Note: the R2 binding's `name` property is a JS getter that Python's
hasattr() cannot see, so the bucket name is configured explicitly.
"""

from __future__ import annotations

import re
from typing import Any, Optional

from pyodide.ffi import to_js

from . import runtime


def _safe_name(name: str) -> str:
    return re.sub(r"[^A-Za-z0-9._-]", "_", name)


def _bucket() -> Any:
    return runtime.env().BUCKET


BUCKET_NAME = "invoice-sheriff-uploads"


def bucket_name() -> str:
    try:
        name = _bucket().name
        if isinstance(name, str) and name:
            return name
    except Exception:
        pass
    return BUCKET_NAME


async def save_invoice_pdf(invoice_id: str, file_name: str, payload: bytes) -> dict:
    """Persists the PDF and returns {uri, size}. size is the raw byte count."""
    key = f"invoices/{invoice_id}/{_safe_name(file_name)}"
    await _bucket().put(key, to_js(payload))
    return {"uri": f"r2://{bucket_name()}/{key}", "size": len(payload)}


async def load_invoice_pdf(uri: str) -> Optional[bytes]:
    """Reads the stored PDF back for extraction."""
    if not uri:
        return None
    key = uri
    if uri.startswith("r2://"):
        # Accept both r2://<bucket>/<key> and r2://<key>.
        remainder = uri[len("r2://"):]
        head, _, tail = remainder.partition("/")
        key = tail if tail and head in (bucket_name(),) else remainder
    obj = await _bucket().get(key)
    if obj is None:
        return None
    buffer = await obj.arrayBuffer()
    # Pyodide hands the JS ArrayBuffer over as a memoryview (which spells it
    # .tobytes()); older runtimes expose JsBuffer.to_bytes()/to_py() instead.
    if isinstance(buffer, (bytes, bytearray, memoryview)):
        return bytes(buffer)
    try:
        return bytes(buffer.to_bytes())
    except AttributeError:
        return bytes(buffer.to_py())
