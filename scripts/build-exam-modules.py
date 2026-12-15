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
def tidy(t):
    """owner 12 Dec 2026: numbered/bulleted lines glued to a bold label rendered as one cluttered paragraph; give lists their blank line."""
    return re.sub(r"(?m)^(?!\s*(?:\d+\.|[-*])\s)(\S[^\n]*)\n(?=\d+\.\s|[-*]\s)", r"\1\n\n", t)
def body(text):
    i = text.find("Content:"); return text[i + 8:] if i >= 0 else text
# Clinical corrections applied after owner-requested check (29 Nov 2026)
FIXES = [("Has condition persisted for &gt;2 years?", "Is it expected to persist for more than 2 years?"), ("(&gt;95% sensitivity)", "(sensitivity about 85%, LR+ about 10)"), ("Single-use disposable speculums and sterile gloves.", "Single-use disposable speculums and clean examination gloves."), (" (see Unilateral Hearing Loss module)", ""), ("constrictive pericarditis, cardiac tamponade)", "constrictive pericarditis; classically absent in tamponade)")]
def fixup(h):
    for a, b in FIXES: h = h.replace(a, b)
    return h
index = {}
for f in sorted(SRC.glob("message-*.md")):
    mid = f.name.split("-")[1]; t = tidy(clean(detex(body(f.read_text()))))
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
if STEP.exists(): (OUT / "cvs.html").open("a").write('<hr/><h2 id="step-by-step">Cardiovascular examination – step by step</h2>' + STEP.read_text().replace('href="/exam/cardiovascular-examination"', 'href="/exam/cvs"'))  # 16 Dec 2026: dead self-link
# owner 9 Dec 2026: regional spine, shoulder and joint special-test supplements
SUP = SRC / "supplements"
for f in sorted(SUP.glob("*.md")):
    h = markdown.markdown(tidy(detex(f.read_text())), extensions=["tables"])
    if f.stem == "shoulder": (OUT / "shoulder.html").write_text(h); index["shoulder"] = "Shoulder"
    else: (OUT / f"{f.stem}.html").open("a").write("<hr/>" + h)
# owner 11 Dec 2026: surgical examination sheets (wound, ulcer, lump, nodes, thyroid, salivary, abdominal mass, hernia, scrotum, veins, arterial, foot)
for f in sorted((SRC / "surgical").glob("*.md")) + sorted((SRC / "amc").glob("*.md")):  # amc: owner 12 Dec 2026 AMC station topics
    t = tidy(detex(f.read_text()))
    if (SRC / "special-tests" / f"{f.stem}.md").exists(): t = re.sub(r"\n### How to do each special test\n.*?(?=\n## |\Z)", "\n", t, flags=re.S)  # replaced by the full guide
    m = re.match(r"#\s+(.+)\n", t); title = m.group(1).strip() if m else f.stem
    (OUT / f"{f.stem}.html").write_text(fixup(markdown.markdown(t[m.end():] if m else t, extensions=["tables"]))); index[f.stem] = title
# owner 11 Dec 2026: ACRRM miniCEX upload merged point by point into matching sections (own words; only points the sheet lacks)
import importlib.util as _mu, html as _h
_ms = _mu.spec_from_file_location("minicex", SRC / "minicex" / "points.py"); _mm = _mu.module_from_spec(_ms); _ms.loader.exec_module(_mm)
for slug, pts in _mm.P.items():
    f = OUT / f"{slug}.html"; t = f.read_text(); extra = []
    for sec, have, point in pts:
        if re.search(have, re.sub(r"<[^>]+>", " ", t), re.I): continue
        li = f"<li>{_h.escape(point)}</li>"
        heads = [m for m in re.finditer(r"<h([2-4])[^>]*>(.*?)</h\1>", t, re.S) if re.search(sec, re.sub(r"<[^>]+>", "", m.group(2)), re.I)]
        done = False
        for lm in re.finditer(r"<li><(em|strong)>(.*?)</\1>\s*:?\s*<ul>", t, re.S):  # "<em>Palpation</em>:<ul>" label lists
            if re.search(sec, re.sub(r"<[^>]+>", "", lm.group(2)), re.I):
                pos = t.index("</ul>", lm.end()); t = t[:pos] + li + t[pos:]; done = True; break
        for hm in ([] if done else heads):
            nxt = re.search(r"<h[1-4][^>]*>", t[hm.end():]); end = hm.end() + (nxt.start() if nxt else len(t) - hm.end())
            lists = list(re.finditer(r"</(ul|ol)>", t[hm.end():end]))
            if lists: pos = hm.end() + lists[-1].start(); t = t[:pos] + li + t[pos:]
            else: t = t[:end] + f"<ul>{li}</ul>" + t[end:]
            done = True; break
        if not done: extra.append(li)
    if extra:
        block = "<h3>Additional examination points</h3><ul>" + "".join(extra) + "</ul>"
        gov = t.find("<h3>Australian Clinical Governance"); cut = t.rfind("<hr", 0, gov) if gov > 0 else -1
        t = t[:cut] + block + t[cut:] if cut > 0 else t + block
    f.write_text(t)
(OUT / "index.json").write_text(json.dumps(index, indent=1))
print(len(index), "modules")
# owner 12 Dec 2026: full special-test guide (position, steps, positive finding, meaning) on every sheet, before the closing note
for f in sorted((SRC / "special-tests").glob("*.md")):
    o = OUT / f"{f.stem}.html"
    if not o.exists(): continue
    t = o.read_text()
    if 'id="special-tests-how"' in t: continue
    g = markdown.markdown(tidy(f.read_text()), extensions=["tables"])
    o.write_text(t + '<hr/><section class="special-tests-how" id="special-tests-how"><h2>Special tests: how to do them and what is positive</h2>' + g + '</section>')
# owner 12 Dec 2026: closing note on every physical examination sheet
NOTE = '<hr/><div class="exam-note" id="before-you-examine"><h3>Before and after every examination</h3><ul><li><strong>Ask permission</strong> to examine the patient and explain what you will do.</li><li><strong>Offer a chaperone</strong> where required (e.g. breast, genital, rectal or intimate examinations) and record the offer.</li><li><strong>Sanitise your hands</strong> before and after examining the patient.</li><li><strong>Thank the patient</strong>, and help them dress and get comfortable if appropriate.</li></ul></div>'
for f in OUT.glob("*.html"):
    if f.stem == "history": continue
    t = f.read_text()
    if 'id="before-you-examine"' not in t: f.write_text(t + NOTE)
# owner 16 Dec 2026: clinical corrections made on GitHub (history, general, male) re-applied on every rebuild; a missing built line stops the build
for slug, pairs in json.loads((SRC / "owner-corrections.json").read_text(encoding="utf-8"))["pairs"].items():
    o = OUT / f"{slug}.html"; t = o.read_text(encoding="utf-8")
    for a, b in pairs:
        if b in t: continue
        if t.count(a) != 1: raise SystemExit(f"owner correction no longer matches {slug}.html: {a[:70]}")
        t = t.replace(a, b)
    o.write_text(t, encoding="utf-8")
