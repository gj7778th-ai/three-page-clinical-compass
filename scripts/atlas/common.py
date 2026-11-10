"""Shared paths and helpers for the GP Atlas batch pipeline (stdlib only)."""
import json, os, datetime
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA = os.path.join(ROOT, "src", "data")
HERE = os.path.dirname(os.path.abspath(__file__))
REGISTRY = os.path.join(HERE, "registry.json")
PROGRESS = os.path.join(DATA, "atlas-progress.json")
CONFIG = os.path.join(HERE, "config.json")

def load(p, default=None):
    if not os.path.exists(p):
        return default
    with open(p, encoding="utf-8") as f:
        return json.load(f)

def save(p, obj, indent=1):
    tmp = p + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=indent)
    os.replace(tmp, p)  # atomic: a crash never leaves a half-written file

def sheet_path(kind, n):
    """Existing ID scheme: presentations src/data/pres/NNNN.json, conditions src/data/cond/NNNN.json."""
    return os.path.join(DATA, "pres" if kind == "presentations" else "cond", f"{n:04d}.json")

def now():
    return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
