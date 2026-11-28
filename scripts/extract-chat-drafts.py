"""Copy saved chat messages into drafts/chat-extracts (unreviewed, never packaged).
Usage: python3 scripts/extract-chat-drafts.py /tmp/tool-results/chat-history/*.md"""
import json, re, sys, pathlib, shutil
out = pathlib.Path("drafts/chat-extracts")
for f in sys.argv[1:]:
    p = pathlib.Path(f); shutil.copy(p, out / "raw" / p.name)
    for block in re.findall(r"```json\s*(\{.*?\})\s*```", p.read_text(), re.S):
        try: d = json.loads(block)
        except Exception as e: print("bad json in", p.name, e); continue
        n = d.get("n")
        if not isinstance(n, int): continue
        dest = out / "cond" / f"{n:04d}.json"
        if dest.exists(): print("duplicate", n, "kept first"); continue
        dest.write_text(json.dumps(d, ensure_ascii=False, indent=1)); print("saved C%d %s" % (n, d.get("title")))

# Presentation drafts are markdown: split on headings like "### P326 (#1837)" or "#### 17. P424 (#1804)".
(out / "pres").mkdir(exist_ok=True)
for f in sys.argv[1:]:
    text = pathlib.Path(f).read_text()
    parts = re.split(r"(?m)^(#{3,4} (?:\d+\. )?P\d+ \(#\d+\)[^\n]*)\n", text)
    for i in range(1, len(parts), 2):
        m = re.search(r"P(\d+) \(#(\d+)\)", parts[i])
        dest = out / "pres" / f"{int(m.group(2)):04d}.md"
        if dest.exists(): continue
        dest.write_text(parts[i] + "\n" + parts[i+1].split("\n---\n### Coverage")[0]); print("saved P%s (#%s)" % m.groups())

# Condition drafts written as markdown: headings like "#### 470. C136 — Title" or "### C141 (#141)".
for f in sys.argv[1:]:
    text = pathlib.Path(f).read_text()
    parts = re.split(r"(?m)^(#{3,4} (?:\d+\. )?C\d+\b[^\n]*)\n", text)
    for i in range(1, len(parts), 2):
        n = int(re.search(r"C(\d+)", parts[i]).group(1))
        dest = out / "cond" / f"{n:04d}.md"
        if dest.exists() or (out / "cond" / f"{n:04d}.json").exists(): continue
        dest.write_text(parts[i] + "\n" + parts[i+1]); print("saved C%d (markdown)" % n)

# Exam questions and care plans: keep each whole reply under its type, named by message number.
KINDS = [("kfp", r"Key Feature|\bKFP\b"), ("emq", r"\bEMQ\b"), ("cce", r"\bCCE\b|Clinical Encounter|Case Discussion|StAMPS"),
         ("mcq", r"\bMCQ\b|Single Best Answer|\bAKT\b"), ("plans", r"MBS Item|Care Plan|GPCCMP|Consultation Card")]
for f in sys.argv[1:]:
    p = pathlib.Path(f); text = p.read_text()
    if re.search(r"(?m)^#{3,4} (?:\d+\. )?[PC]\d+", text): continue  # sheet batches handled above
    for kind, pat in KINDS:
        if len(re.findall(pat, text)) >= 3:
            d = out / ("plans" if kind == "plans" else f"exam/{kind}"); d.mkdir(parents=True, exist_ok=True)
            dest = d / p.name.split("-")[1].join(["msg-", ".md"])
            if not dest.exists(): dest.write_text(text); print("saved", kind, p.name)
            break
