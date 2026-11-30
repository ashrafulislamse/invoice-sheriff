"""Extract error lines from a `wrangler tail --format json` log file."""
import json
import re
import sys

path = sys.argv[1] if len(sys.argv) > 1 else "tail.log"
raw = open(path, encoding="utf-8", errors="replace").read()

# wrangler emits concatenated JSON objects (one per event); parse each.
dec = json.JSONDecoder()
idx, events = 0, []
while idx < len(raw):
    stripped = raw[idx:].lstrip()
    if not stripped:
        break
    idx = len(raw) - len(stripped)
    try:
        obj, end = dec.raw_decode(raw, idx)
    except json.JSONDecodeError:
        idx += 1
        continue
    events.append(obj)
    idx += end

for ev in events:
    for log in ev.get("logs", []):
        parts = log.get("message", [])
        text = " ".join(p if isinstance(p, str) else json.dumps(p) for p in parts)
        if log.get("level") == "error" or "error" in text.lower():
            print(text)
            print("-" * 60)
