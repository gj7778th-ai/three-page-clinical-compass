"""Deterministic: converts recovered chat exam/history modules (drafts/chat-extracts/exam-modules) into static HTML in public/exam-modules. Copies the draft words; no AI."""
import re, json, pathlib, markdown
SRC = pathlib.Path("drafts/chat-extracts/exam-modules"); OUT = pathlib.Path("public/exam-modules"); OUT.mkdir(parents=True, exist_ok=True)
SLUGS = {
 "2162": ["spine","hip","knee","foot-ankle","cvs","resp","abdo","gut","male","female","eye","ent","mouth","gait","heent","cns","pns","vascular"],
 "2164": ["ankle","general","mse","neonate","child","development","speech","obstetric","gyn"],
}
TEX = [(r"\\text\{([^}]*)\}", r"\1"), (r"\\circ", "°"), (r"\\ge(q)?", "≥"), (r"\\le(q)?", "≤"), (r"\\times", "×"), (r"\\alpha", "α"), (r"\\beta", "β"), (r"\\mu", "µ"), (r"\\pm", "±"), (r"\\%", "%"), (r"\\rightarrow|\\to", "→"), (r"\\frac\{([^}]*)\}\{([^}]*)\}", r"(\1) / (\2)"), (r"\\,", " "), (r"\^\{?([0-9+-]+)\}?", r"<sup>\1</sup>"), (r"_\{([^}]*)\}", r"<sub>\1</sub>"), (r"\\sim", "~"), (r"\\div", "÷"), (r"\^\{?°\}?", "°"), (r"_([A-Za-z0-9])", r"<sub>\1</sub>"), (r"--", "–")]
def detex(s):
    def fix(m):
        t = m.group(1)
        for a, b in TEX: t = re.sub(a, b, t)
        return t
    s = re.sub(r"\\\[(.*?)\\\]", lambda m: "\n\n" + fix(m) + "\n\n", s, flags=re.S)
    return re.sub(r"\$([^$\n]+)\$", fix, s)
def clean(t):
    return re.sub(r"^\* \*\*Chapter\*\*:.*\n", "", t, flags=re.M)
def body(text):
    i = text.find("Content:"); return text[i + 8:] if i >= 0 else text
# Clinical corrections applied after owner-requested check (29 Nov 2026)
FIXES = [("Has condition persisted for &gt;2 years?", "Is it expected to persist for more than 2 years?"), ("(&gt;95% sensitivity)", "(sensitivity about 85%, LR+ about 10)"), ("Single-use disposable speculums and sterile gloves.", "Single-use disposable speculums and clean examination gloves."), (" (see Unilateral Hearing Loss module)", ""), ("constrictive pericarditis, cardiac tamponade)", "constrictive pericarditis; classically absent in tamponade)")]
def fixup(h):
    for a, b in FIXES: h = h.replace(a, b)
    return h
index = {}
for f in sorted(SRC.glob("message-*.md")):
    mid = f.name.split("-")[1]; t = clean(detex(body(f.read_text())))
    parts = re.split(r"^### (\d+)\. (.+)$", t, flags=re.M)
    if mid == "2166":
        html = markdown.markdown(t, extensions=["tables", "fenced_code"])
        (OUT / "history.html").write_text(html); index["history"] = "All Types of Clinical Histories"; continue
    trailer = ""
    for k in range(1, len(parts), 3):
        n, title, content = int(parts[k]), parts[k + 1].strip(), parts[k + 2]
        tail = re.split(r"^### (?!\d)", content, maxsplit=1, flags=re.M)
        if len(tail) > 1: trailer = "### " + tail[1]; content = tail[0]
        slug = SLUGS[mid][n - 1]
        (OUT / f"{slug}.html").write_text(fixup(markdown.markdown(content.strip().strip("-").strip(), extensions=["tables", "fenced_code"])))
        index[slug] = title
    # shared references / governance trailer appended to every module from this message
    if trailer:
        th = markdown.markdown(trailer, extensions=["tables"])
        for slug in SLUGS[mid]: (OUT / f"{slug}.html").open("a").write("<hr/>" + th)
# owner 4 Dec 2026: merge the step-by-step cardiovascular guide into S15 (guide URL kept)
STEP = pathlib.Path("public/chat-guides/cvs-examination.html")
if STEP.exists(): (OUT / "cvs.html").open("a").write('<hr/><h2 id="step-by-step">Cardiovascular examination – step by step</h2>' + STEP.read_text())
# owner 9 Dec 2026: regional spine, shoulder and joint special-test supplements
SUP = SRC / "supplements"
for f in sorted(SUP.glob("*.md")):
    h = markdown.markdown(detex(f.read_text()), extensions=["tables"])
    if f.stem == "shoulder": (OUT / "shoulder.html").write_text(h); index["shoulder"] = "Shoulder"
    else: (OUT / f"{f.stem}.html").open("a").write("<hr/>" + h)
(OUT / "index.json").write_text(json.dumps(index, indent=1))
print(len(index), "modules")
