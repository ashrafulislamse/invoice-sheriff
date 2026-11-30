import glob, sys
from pypdf import PdfReader

ok = True
for path in sorted(glob.glob("E:/Interview-Showcase/portalsentry/invoice-agent-api/public/samples/*.pdf")):
    name = path.split("\\")[-1].split("/")[-1]
    intentionally_unreadable = name in ("invoice_INV1053.pdf", "invoice_INV1057.pdf")
    try:
        reader = PdfReader(path)
        n = len(reader.pages)
        text = "\n".join((p.extract_text() or "") for p in reader.pages).strip()
        print(f"{name}: {n} page(s), text {len(text)} chars")
        if name == "invoice_INV1054.pdf" and n != 3:
            print("  ERROR: expected 3 pages"); ok = False
        if name == "invoice_INV1057.pdf" and text:
            print("  ERROR: scanned sample must have NO text layer"); ok = False
        if not intentionally_unreadable and len(text) < 100:
            print("  ERROR: expected extractable text"); ok = False
    except Exception as exc:
        if intentionally_unreadable:
            print(f"{name}: unreadable as intended ({name == 'invoice_INV1053.pdf' and 'corrupt' or 'no text layer'}) OK")
        else:
            print(f"{name}: UNEXPECTED ERROR {exc}"); ok = False

print("ALL SAMPLES OK" if ok else "SAMPLES FAILED")
sys.exit(0 if ok else 1)
