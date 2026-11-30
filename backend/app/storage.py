"""File storage — Cloud Storage bucket in production, local dir for development."""

from __future__ import annotations

import os
import re
from typing import Optional

from . import config

LOCAL_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "uploads")

_gcs_client = None


def _safe_name(name: str) -> str:
    return re.sub(r"[^A-Za-z0-9._-]", "_", name)


def save_invoice_pdf(invoice_id: str, file_name: str, payload: bytes) -> dict:
    """Persists the PDF and returns {uri, size}. size is the raw byte count."""
    if config.GCS_BUCKET:
        global _gcs_client
        if _gcs_client is None:
            from google.cloud import storage

            _gcs_client = storage.Client(project=config.GCP_PROJECT)
        bucket = _gcs_client.bucket(config.GCS_BUCKET)
        blob = bucket.blob(f"invoices/{invoice_id}/{_safe_name(file_name)}")
        blob.upload_from_string(payload, content_type="application/pdf")
        return {"uri": f"gs://{config.GCS_BUCKET}/{blob.name}", "size": len(payload)}

    os.makedirs(LOCAL_DIR, exist_ok=True)
    path = os.path.join(LOCAL_DIR, f"{invoice_id}_{_safe_name(file_name)}")
    with open(path, "wb") as fh:
        fh.write(payload)
    return {"uri": path, "size": len(payload)}


def load_invoice_pdf(uri: str) -> Optional[bytes]:
    """Reads the stored PDF back for extraction."""
    if uri.startswith("gs://"):
        global _gcs_client
        if _gcs_client is None:
            from google.cloud import storage

            _gcs_client = storage.Client(project=config.GCP_PROJECT)
        path = uri[len("gs://"):]
        bucket_name, _, blob_name = path.partition("/")
        blob = _gcs_client.bucket(bucket_name).blob(blob_name)
        return blob.download_as_bytes()

    if uri and os.path.isfile(uri):
        with open(uri, "rb") as fh:
            return fh.read()
    return None
