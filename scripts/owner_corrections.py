"""Deterministic: re-applies the owner's GitHub clinical edits (drafts/chapter-sources/owner-corrections.json) to a rebuilt chapter. Stops if the built text has drifted."""
import json
from pathlib import Path
STORE = Path(__file__).resolve().parent.parent / "drafts/chapter-sources/owner-corrections.json"
def apply(key, out=None):
    """key: packaged path the edits were recorded for; out: file to rewrite (defaults to key)."""
    path = Path(out or key); t = path.read_text(encoding="utf-8"); n = 0
    for a, b in json.loads(STORE.read_text(encoding="utf-8"))["files"].get(key, []):
        if b in t and a not in t: continue
        if t.count(a) != 1: raise SystemExit(f"owner correction no longer matches {key}: {a[:70]!r}")
        t = t.replace(a, b); n += 1
    path.write_text(t, encoding="utf-8"); return n
