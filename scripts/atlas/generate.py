"""GP Atlas batch generator.
Usage:
  python scripts/atlas/generate.py --count 5                # real run (needs OPENAI_API_KEY)
  python scripts/atlas/generate.py --count 5 --mock         # offline dry run, writes to /tmp only
  python scripts/atlas/generate.py --scheduled              # daily run; exits unless it is 10am Melbourne
Restartable: an item is skipped if its file already exists; registry is saved after every item."""
import argparse, json, os, sys, time, threading, urllib.request, urllib.error, datetime
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
from common import *
from normalize import normalize
from validate import validate, similarity
import registry as reg

SYSTEM = """You are an Australian general practice medical editor writing one sheet of the GP Atlas desktop reference.
Rules:
- Australian context: RACGP (Red Book, AJGP), Therapeutic Guidelines, AMH, PBS, Australian Immunisation Handbook, Heart Foundation, Diabetes Australia, ASHM, CARPA, RCH guidelines as relevant. Australian spelling and units. Generic medicine names only - never trade/brand names, except Australian vaccine brand names.
- Content must be specific to THIS title: real discriminating questions, positive findings with sensitivity/specificity where known, condition-specific management. No generic filler, no 'treat the cause and refer'.
- List clinically indicated medicine options only, using generic names (except Australian vaccine brand names); include appropriate dose, adverse effects, contraindications, interactions and monitoring. Never add irrelevant drugs to satisfy a count.
- Include home remedies/home care, procedures (with steps when surgical), and GP Domains (health checks, care plans, immunisation, screening).
- References: only name real, well-known guideline documents you are confident exist. Put them in "references" (strings) AND "sourceMeta": [{"title","publisher","year":int,"section"(optional),"verification":"unverified"}]. Never invent URLs, DOIs, page numbers or authors. Fewer honest sources beat many invented ones.
- MANDATORY KEYS CHECKLIST: before replying, confirm every top-level key of the example is present and non-empty except a clinically justified empty drugs list, especially "discriminators", "openingQuestions", "conditionMgmt", "drugs", "gpDomains" (healthChecks, carePlan, immunisations, screening), "referral", "safetyNet", "references", "sourceMeta".
- Counselling/care-coordination consultations (e.g. IVF counselling, hospital-to-home transition) require medication reconciliation and indication-based medicine review, not automatic new prescriptions. Use an empty "drugs" array when no medicine is genuinely relevant, with detailed non-drug management.
- Output ONE JSON object with exactly the same keys and structure as the example. Do not copy the example's clinical content."""

REPAIR_HINTS = {
    "gpDomains": "gpDomains must be an object with healthChecks, carePlan, immunisations and screening, specific to this presentation (MBS items where relevant).",
    "drugs": "drugs must be an array of {drug (generic name only), class, dose, sideEffects, interactions, monitoring}; include medicines only when clinically indicated; counselling consultations may have an empty list.",
    "discriminators": "discriminators must be an array of {cause, question, positive} specific to this presentation.",
    "openingQuestions": "openingQuestions must be an array of the initial discriminating questions.",
    "sourceMeta": "sourceMeta must list real guideline documents with title, publisher, year and verification 'unverified'.",
}

lock = threading.Lock()
stop = threading.Event()

def exemplar(kind):
    p = sheet_path(kind, 6 if kind == "presentations" else 1)
    d = load(p)
    if not isinstance(d, dict):
        raise RuntimeError(f"Source schema exemplar missing or invalid: {p}")
    d.pop("variantDdx", None)
    return d

def parse_json(t):
    t = t.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    try:
        return json.JSONDecoder().raw_decode(t[t.index("{"):])[0]
    except Exception:
        import re
        return json.loads(re.sub(r",\s*([}\]])", r"\1", t[t.index("{"):t.rindex("}")+1]))

def call_openai(model, kind, item, previous=None, validation_errors=None):
    ex = exemplar(kind)
    if not ex or not isinstance(ex, dict):
        raise RuntimeError("Source schema exemplar is missing or invalid; generation halted")
    user = (f"Write the {kind[:-1]} sheet for: \"{item['title']}\" (chapter/system: {item['chapter']}).\n{item.get('extra','')}\n"
            f"Set \"n\": {item['n']} and \"title\" to that text. Add \"sourceMeta\" as specified.\n"
            f"EXAMPLE (structure only):\n{json.dumps(ex, ensure_ascii=False)}")
    if previous is not None and validation_errors:
        user += ("\nREPAIR PREVIOUS OUTPUT. Fix every validation error below without removing valid clinical detail. "
                 "Keep Australian context, the exact patient presentation, full references and sourceMeta. "
                 "Return one complete corrected JSON object, not a patch.\n"
                 + "".join(f"HINT: {h}\n" for k, h in REPAIR_HINTS.items() if any(k in e for e in validation_errors)) +
                 "ERRORS: " + json.dumps(validation_errors, ensure_ascii=False) + "\n"
                 "PREVIOUS OUTPUT: " + json.dumps(previous, ensure_ascii=False))
    body = json.dumps({"model": model, "response_format": {"type": "json_object"},
                       "messages": [{"role": "system", "content": SYSTEM}, {"role": "user", "content": user}]}).encode()
    req = urllib.request.Request("https://ai.gateway.lovable.dev/v1/chat/completions", data=body, headers={
        "Authorization": f"Bearer {os.environ['LOVABLE_API_KEY']}", "Content-Type": "application/json"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                res = json.load(r)
            u = res.get("usage", {})
            return parse_json(res["choices"][0]["message"]["content"]), u.get("prompt_tokens", 0), u.get("completion_tokens", 0)
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:300]
            if e.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(20 * (attempt + 1)); continue
            raise RuntimeError(f"Gateway HTTP {e.code}: {msg}")

def mock_sheet(kind, n, title):
    """Deterministic offline sheet used to test the pipeline without spending money."""
    w = title_kw = title.replace("Doctor, I have", "").strip(" .") or title
    lines = [f"{w}: specific point {i} about assessment, red flags and follow-up in Australian general practice." for i in range(160)]
    drugs = [{"drug": f"Mockdrug{i} (Brand{i})", "class": "Class", "dose": f"{i*10} mg daily", "sideEffects": "nausea",
              "interactions": "none", "monitoring": "EUC"} for i in range(1, 5)]
    src = [{"title": "Therapeutic Guidelines", "publisher": "Therapeutic Guidelines Ltd", "year": 2024, "verification": "unverified"}]
    if kind == "conditions":
        return {"n": n, "title": title, "system": "Mock", "short": {"summary": " ".join(lines[:20])},
                "long": {"definition": " ".join(lines[20:40]), "management": lines[40:], "drugs": drugs},
                "references": ["Therapeutic Guidelines"], "sourceMeta": src, "_mock": True}
    keys = ["objectives", "triage", "history", "examination", "investigations", "differentials", "conditionMgmt",
            "referral", "safetyNet", "discriminators", "openingQuestions", "gpDomains"]
    d = {k: lines[i*12:(i+1)*12] for i, k in enumerate(keys)}
    d.update({"n": n, "id": f"p-{n}", "number": n, "title": title, "drugs": drugs,
              "references": ["Therapeutic Guidelines"], "sourceMeta": src, "_mock": True})
    return d

def main():
    cfg = load(CONFIG)
    ap = argparse.ArgumentParser()
    ap.add_argument("--kind", default="auto", choices=["auto", "presentations", "conditions"])
    ap.add_argument("--count", type=int)
    ap.add_argument("--chapter", default="")
    ap.add_argument("--mock", action="store_true")
    ap.add_argument("--scheduled", action="store_true")
    ap.add_argument("--retry-failed", action="store_true")
    ap.add_argument("--workers", type=int, default=6)
    a = ap.parse_args()

    if a.scheduled:
        from zoneinfo import ZoneInfo
        h = datetime.datetime.now(ZoneInfo(cfg["schedule_timezone"])).hour
        if h != cfg["schedule_local_hour"] and not os.environ.get("ATLAS_FORCE"):
            print(f"Not {cfg['schedule_local_hour']}:00 in Melbourne (hour={h}); skipping."); return 0
    count = a.count if a.count is not None else (cfg["daily_batch_size"] if a.scheduled else cfg["test_batch_size"])
    if not cfg["pipeline_validated"] and count > cfg["test_batch_size"]:
        print(f"Pipeline not yet validated -> limiting to {cfg['test_batch_size']} test items. "
              "Set pipeline_validated=true in scripts/atlas/config.json after reviewing the first draft PR.")
        count = cfg["test_batch_size"]
    count = min(count, cfg.get("hard_max_per_run", 5))
    if count < 1:
        print("Batch count must be positive."); return 2
    if not a.mock and not os.environ.get("LOVABLE_API_KEY"):
        print("OPENAI_API_KEY is not set (add it under GitHub repo Settings -> Secrets -> Actions)."); return 2

    items = reg.build()
    kinds = cfg["order"] if a.kind == "auto" else [a.kind]
    want = ("pending", "failed") if a.retry_failed else ("pending",)
    # Finish recoverable incomplete chapters first; exhausted failures still require --retry-failed.
    queue = [it for k in kinds for it in sorted(items.values(), key=lambda x: (-int(x.get("attempts", 0) > 0), x["n"]))
             if it["kind"] == k and it["status"] in want and a.chapter.lower() in it["chapter"].lower()][:count]
    print(f"Queue: {len(queue)} items")
    out_root = "/tmp/atlas-mock" if a.mock else None
    # Control spend predictably during the first real-world validation: avoid
    # concurrent paid API calls that can exceed the soft cap before it triggers.
    if False:
        print("Phase 1 safety: forcing one paid request at a time.")
        a.workers = 1
    run = {"started": now(), "mock": a.mock, "model": cfg["model"], "requested": count,
           "ok": 0, "failed": 0, "input_tokens": 0, "output_tokens": 0, "items": []}
    made = []
    max_repairs = 1  # Phase 1: allow one paid repair attempt per incomplete sheet

    def work(it):
        key = f"{it['kind'][0]}{it['n']}"
        path = sheet_path(it["kind"], it["n"])
        if out_root:
            path = os.path.join(out_root, os.path.relpath(path, DATA))
        if os.path.exists(path) or stop.is_set():
            return  # restart safety: never overwrite; spend cap reached
        try:
            if a.mock:
                doc, ti, to = mock_sheet(it["kind"], it["n"], it["title"]), 0, 0
            else:
                doc, ti, to = call_openai(cfg["model"], it["kind"], it)
            doc["n"] = it["n"]; doc["title"] = it["title"]
            normalize(doc, it.get("title", "")); doc["_generated"] = {"at": now(), "model": cfg["model"], "pipeline": "atlas-batch", "reviewed": False}
            errs = validate(it["kind"], it["n"], it["title"], doc)
            with lock:
                for other in made:
                    if other[0] == it["kind"] and not a.mock and similarity(doc, other[1]) > 0.85:
                        errs.append("near-duplicate of another sheet in this batch")
                run["input_tokens"] += ti; run["output_tokens"] += to
            # Do not discard a mostly good chapter because its first response was incomplete.
            # A repair request is billed, so keep a strict bounded attempt count.
            with lock:
                already_over_cap = (run["input_tokens"] / 1e6 * cfg["price_per_million_input_usd"]
                                    + run["output_tokens"] / 1e6 * cfg["price_per_million_output_usd"]
                                    >= cfg.get("max_cost_usd_per_run", 1.0))
                if already_over_cap:
                    stop.set()
            for _ in range(max_repairs if not a.mock else 0):
                if not errs or stop.is_set():
                    break
                fixed, ri, ro = call_openai(cfg["model"], it["kind"], it, previous=doc, validation_errors=errs)
                doc, ti, to = fixed, ri, ro
                doc["n"] = it["n"]; doc["title"] = it["title"]
                normalize(doc, it.get("title", "")); doc["_generated"] = {"at": now(), "model": cfg["model"], "pipeline": "atlas-batch", "reviewed": False}
                errs = validate(it["kind"], it["n"], it["title"], doc)
                with lock:
                    run["input_tokens"] += ri; run["output_tokens"] += ro
                    for other in made:
                        if other[0] == it["kind"] and similarity(doc, other[1]) > 0.85:
                            errs.append("near-duplicate of another sheet in this batch")
            with lock:
                if run["input_tokens"] / 1e6 * cfg["price_per_million_input_usd"] + run["output_tokens"] / 1e6 * cfg["price_per_million_output_usd"] > cfg.get("max_cost_usd_per_run", 1.0):
                    stop.set()
            if errs:
                raise ValueError("; ".join(errs))
            os.makedirs(os.path.dirname(path), exist_ok=True)
            save(path, doc)
            with lock:
                made.append((it["kind"], doc))
                items[key].update(status="generated", generated_at=now(), error="")
                run["ok"] += 1; run["items"].append({"key": key, "title": it["title"], "result": "ok"})
        except Exception as e:
            with lock:
                att = items[key].get("attempts", 0) + 1
                items[key].update(attempts=att, error=str(e)[:500],
                                  status="failed" if att >= cfg["max_attempts_per_item"] else "pending")
                run["failed"] += 1; run["items"].append({"key": key, "title": it["title"], "result": str(e)[:200]})
        finally:
            with lock:
                if not a.mock:
                    save(REGISTRY, {"updated": now(), "items": items}, indent=0)  # checkpoint
            print(f"  {key} {it['title'][:60]} -> {items[key]['status']}")

    with ThreadPoolExecutor(max_workers=max(1, a.workers)) as ex:
        list(ex.map(work, queue))
    run["finished"] = now()
    run["cost_usd"] = round(run["input_tokens"] / 1e6 * cfg["price_per_million_input_usd"]
                            + run["output_tokens"] / 1e6 * cfg["price_per_million_output_usd"], 4)
    if not a.mock:
        reg.summarise(items, [run])
    body = (f"## GP Atlas batch {run['started'][:10]}\n\nGenerated **{run['ok']}**, failed **{run['failed']}**, "
            f"model `{run['model']}`, tokens {run['input_tokens']}+{run['output_tokens']}, est. cost US${run['cost_usd']}\n\n"
            "All sources are marked *unverified* - please check references before merging. Do not merge without review.\n\n"
            + "\n".join(f"- {i['key']} {i['title']} - {i['result']}" for i in run["items"]))
    with open(os.path.join("/tmp" if a.mock else HERE, "last_run.md"), "w") as f:
        f.write(body)
    print(body[:2000])
    if run["failed"]:
        print("ERROR: Batch contained failed sheets. Review the report before retrying.")
        return 1
    if not a.mock and run["ok"] != len(queue):
        print(f"ERROR: Incomplete real batch: {run['ok']} of {len(queue)} sheets generated.")
        return 1
    return 0

if __name__ == "__main__":
    sys.exit(main())
