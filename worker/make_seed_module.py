"""One-off generator: convert app/seed_data.json into app/seed_data.py.

The Python Workers bundler (pywrangler) only packages .py files from the
project, so the JSON seed is embedded as an importable module instead. Run
this from worker/ whenever the seed data changes:

    python scripts/../../worker/make_seed_module.py  (see README)
"""

import json
from pathlib import Path

HERE = Path(__file__).parent
TARGET = HERE / "app" / "seed_data.py"

raw = (HERE / "app" / "seed_data.json").read_text(encoding="utf-8")
data = json.loads(raw)
assert '"""' not in raw, "JSON contains a triple double-quote; escape needed"

body = (
    '"""Seeded demo data, embedded as a module.\n\n'
    "Generated from app/seed_data.json (the frontend's mock data) because the\n"
    "Python Workers bundler packages only .py project files — data files would\n"
    "silently be missing at runtime. Regenerate with worker/make_seed_module.py\n"
    'after changing the JSON."""\n\n'
    "import json\n\n"
    "_RAW = r\"\"\"\n"
    + raw.strip()
    + '\n"""\n\n'
    + "SEED: dict = json.loads(_RAW)\n"
)
TARGET.write_text(body, encoding="utf-8")
print(f"wrote {TARGET} ({len(body)} bytes)")
