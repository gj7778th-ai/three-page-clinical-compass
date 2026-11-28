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
