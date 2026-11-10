"""Build/refresh the master registry from catalogue.json + conditions.json.
Never renumbers: IDs come straight from the existing `n` fields. Existing files are marked completed."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import *

def build():
    old = load(REGISTRY, {"items": {}})["items"]
    items = {}
    cat = load(os.path.join(DATA, "catalogue.json"))
    cond = load(os.path.join(DATA, "conditions.json"))
    cardio = os.path.join(DATA, "cardio")
    for kind, rows in (("presentations", cat), ("conditions", cond)):
        for r in rows:
            n = r["n"]
            key = f"{kind[0]}{n}"
            prev = old.get(key, {})
            exists = os.path.exists(sheet_path(kind, n)) or (
                kind == "presentations" and os.path.exists(os.path.join(cardio, f"{n:03d}.json")))
            status = prev.get("status", "pending")
            if exists and status not in ("reviewed", "generated"):
                status = "completed"
            if not exists and status in ("completed", "generated", "reviewed"):
                status = "pending"
            items[key] = {**prev, "kind": kind, "n": n,
                          "title": r.get("t") or r.get("title") or r.get("name"),
                          "chapter": r.get("s") or r.get("system") or r.get("c") or "",
                          "status": status}
    save(REGISTRY, {"updated": now(), "items": items}, indent=0)
    return items

def summarise(items, runs=None):
    prog = load(PROGRESS, {"runs": []})
    s = {}
    for it in items.values():
        k = s.setdefault(it["kind"], {"total": 0, "completed": 0, "generated": 0, "reviewed": 0, "pending": 0, "failed": 0})
        k["total"] += 1
        k[it["status"]] = k.get(it["status"], 0) + 1
    prog["updated"] = now()
    prog["totals"] = s
    if runs is not None:
        prog["runs"] = (prog.get("runs", []) + runs)[-60:]
    cost = sum(r.get("cost_usd", 0) for r in prog.get("runs", []))
    prog["cumulative"] = {"cost_usd": round(cost, 4),
                          "input_tokens": sum(r.get("input_tokens", 0) for r in prog.get("runs", [])),
                          "output_tokens": sum(r.get("output_tokens", 0) for r in prog.get("runs", []))}
    prog["failed"] = [{"key": k, "title": v["title"], "error": v.get("error", "")[:200]}
                      for k, v in items.items() if v["status"] == "failed"][:100]
    save(PROGRESS, prog)
    return prog

if __name__ == "__main__":
    it = build()
    print(summarise(it)["totals"])
