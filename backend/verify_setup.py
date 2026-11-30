#!/usr/bin/env python
"""Pre-deployment readiness check for Invoice Sheriff.

Run this after pasting your keys into backend/.env (or exporting them):

    python verify_setup.py

It verifies, in order:
  1. Python dependencies (fastapi, google-adk, google-genai, pypdf)
  2. Configuration (which mode the API will run in)
  3. Gemini access — makes a REAL model call if a key is present
  4. gcloud CLI — installed, authenticated, project + billing
  5. Google Cloud services (Firestore / GCS) if a project is configured

Exits 0 when everything needed for the hackathon demo is ready.
"""

from __future__ import annotations

import shutil
import subprocess
import sys

FAILURES = 0


def step(name: str, ok: bool, detail: str = "") -> None:
    global FAILURES
    mark = "PASS" if ok else "FAIL"
    if not ok:
        FAILURES += 1
    suffix = f"  ({detail})" if detail else ""
    print(f"[{mark}] {name}{suffix}")


def main() -> int:
    print("== 1. Python dependencies ==")
    deps = {
        "fastapi": "fastapi",
        "google-adk": "google.adk",
        "google-genai": "google.genai",
        "pypdf": "pypdf",
        "python-dotenv": "dotenv",
    }
    for label, module in deps.items():
        try:
            __import__(module)
            step(f"{label} installed", True)
        except ImportError as exc:
            step(f"{label} installed", False, str(exc))

    print("== 2. Configuration ==")
    from app import config

    step(
        "Gemini model is 3.5 or newer",
        config.GEMINI_MODEL.startswith("gemini-3") or config.GEMINI_MODEL.startswith("gemini-4"),
        config.GEMINI_MODEL,
    )
    if config.USE_VERTEX_AI:
        step("Auth mode", True, "Vertex AI (service-account)")
    elif config.GEMINI_API_KEY:
        step("Gemini API key present", True, f"…{config.GEMINI_API_KEY[-6:]}")
    else:
        step(
            "Gemini API key present",
            False,
            "no key — API falls back to the scripted pipeline (set GEMINI_API_KEY in backend/.env)",
        )

    print("== 3. Gemini (real call) ==")
    if config.GEMINI_API_KEY and not config.USE_VERTEX_AI:
        try:
            from google import genai

            client = genai.Client(api_key=config.GEMINI_API_KEY)
            response = client.models.generate_content(
                model=config.GEMINI_MODEL,
                contents='Reply with exactly the word: sheriff',
            )
            text = (getattr(response, "text", None) or "").strip()
            step("Gemini responds", bool(text), f"model replied: {text[:40]!r}")
        except Exception as exc:
            step("Gemini responds", False, f"{type(exc).__name__}: {exc}")
    elif config.USE_VERTEX_AI:
        try:
            from google import genai

            client = genai.Client(vertexai=True, project=config.GCP_PROJECT, location=config.GCP_LOCATION)
            step("Vertex AI client initialised", True, f"{config.GCP_PROJECT}/{config.GCP_LOCATION}")
        except Exception as exc:
            step("Vertex AI client initialised", False, f"{type(exc).__name__}: {exc}")
    else:
        print("[skip] no key — add GEMINI_API_KEY to backend/.env and re-run")

    print("== 4. gcloud CLI ==")
    gcloud = shutil.which("gcloud") or str(
        __import__("pathlib").Path.home() / "AppData/Local/Google/Cloud SDK/google-cloud-sdk/bin/gcloud.cmd"
    )
    try:
        version = subprocess.run([gcloud, "version"], capture_output=True, text=True, timeout=60)
        step("gcloud installed", version.returncode == 0, version.stdout.splitlines()[0] if version.stdout else "")
    except Exception as exc:
        step("gcloud installed", False, str(exc))
        print("\nResult: NOT READY — install gcloud first.")
        return 1

    account = subprocess.run([gcloud, "config", "get-value", "account"], capture_output=True, text=True)
    account_ok = account.stdout.strip() not in ("", "(unset)")
    step("gcloud authenticated", account_ok, account.stdout.strip() or "run: gcloud auth login")
    if not account_ok:
        print("\nResult: NOT READY — run `gcloud auth login` (a browser will open), then re-run.")
        return 1

    project = subprocess.run([gcloud, "config", "get-value", "project"], capture_output=True, text=True)
    project_id = project.stdout.strip()
    step("project selected", project_id not in ("", "(unset)"), project_id or "run: gcloud config set project PROJECT_ID")

    if project_id and project_id not in ("(unset)",):
        billing = subprocess.run(
            [gcloud, "beta", "billing", "projects", "describe", project_id],
            capture_output=True, text=True,
        )
        step(
            "billing enabled on project",
            billing.returncode == 0 and "billingEnabled: true" in billing.stdout,
            "" if billing.returncode == 0 else billing.stderr.strip()[:120],
        )

    print("== 5. Google Cloud services (only when project is set) ==")
    if project_id and project_id not in ("(unset)", ""):
        try:
            from google.cloud import firestore

            client = firestore.Client(project=project_id)
            client.collections()
            step("Firestore reachable", True)
        except Exception as exc:
            step("Firestore reachable", False, f"{type(exc).__name__}: {exc}")
        try:
            from google.cloud import storage

            client = storage.Client(project=project_id)
            client.list_buckets(max_results=1)
            step("Cloud Storage reachable", True)
        except Exception as exc:
            step("Cloud Storage reachable", False, f"{type(exc).__name__}: {exc}")
    else:
        print("[skip] no project selected yet (deploy.sh will create the resources)")

    print()
    if FAILURES == 0:
        print("Result: READY — deploy with:  bash deploy.sh")
        return 0
    print(f"Result: {FAILURES} issue(s) above need fixing before deploy.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
