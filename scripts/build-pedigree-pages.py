#!/usr/bin/env python3
"""Deterministic: rebuild genetics-master-01 and -03 (pedigree pages) from the owner's chat PDF.
Text from the parsed PDF (drafts/chat-extracts/genetics-pedigree-source.md); every boxed diagram is cropped
from the PDF page render and uploaded once as a CDN asset (pointers cached in drafts/chat-extracts/pedigree-assets.json).
Drops only prompts, page markers, picture descriptions, diagram labels, and ChatGPT/GitHub chrome."""
import re, json, html, subprocess, pathlib, markdown, pdfplumber
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent
PDF = "/mnt/user-uploads/project/Create_Inheritance_Picture.pdf"
SRC = R/"drafts/chat-extracts/genetics-pedigree-source.md"
CACHE = R/"drafts/chat-extracts/pedigree-assets.json"
TMP = pathlib.Path("/tmp/pedigree-build"); TMP.mkdir(exist_ok=True)
DPI = 150
PAGES = {"01": (lambda l: l.startswith("## Constructing a pedigree"), lambda l: l.startswith("## **GitHub files**")),
         "03": (lambda l: l.startswith("## **How to draw a genetic pedigree**"), lambda l: l.startswith("how to counsel a patient"))}
TITLES = {"01": ("Section 1 of 23", "Drawing and reading a genetic pedigree", '<a href="/guide/genetics-master">← Chapter contents</a> · <a href="/guide/genetics-master">Contents</a> · <a href="/guide/genetics-master-02">Next →</a>'),
          "03": ("Section 3 of 23", "How to draw a pedigree, with pedigrees of common inherited diseases", '<a href="/guide/genetics-master-02">← Previous</a> · <a href="/guide/genetics-master">Contents</a> · <a href="/guide/genetics-master-04">Next →</a>')}

def boxes(pdf, n):
    p = pdf.pages[n-1]; seen = []
    for r in p.rects + p.curves:
        b = (round(r["x0"]), round(r["top"]), round(r["x1"]), round(r["bottom"]))
        if r["width"] > 200 and r["height"] > 40 and b != (45, 45, 550, 796) and b not in seen: seen.append(b)
    out = []
    for b in sorted(seen, key=lambda b: b[1]):
        inner = [o for o in p.curves + p.lines + p.rects if o["x0"] >= b[0]+2 and o["x1"] <= b[2]-2 and o["top"] >= b[1]+2 and o["bottom"] <= b[3]-2]
        def ov(o):
            ix = max(0, min(b[2], o[2]) - max(b[0], o[0])); iy = max(0, min(b[3], o[3]) - max(b[1], o[1]))
            return ix*iy / ((b[2]-b[0])*(b[3]-b[1]))
        if len(inner) >= 3 and not any(ov(o) > 0.6 for o in out): out.append(b)
    return out

def render(n):
    f = TMP/f"pg-{n:02d}.png"
    if not f.exists(): subprocess.run(["pdftoppm", "-r", str(DPI), "-png", "-f", str(n), "-l", str(n), "-singlefile", PDF, str(f)[:-4]], check=True)
    return Image.open(f)

def crops(pdf, n):
    """Diagram pictures on page n; a box running off the page bottom is stitched to the top box of the next page."""
    s = DPI/72; res = []
    for b in boxes(pdf, n):
        if b[1] <= 46 and n > 1 and any(x[3] >= 790 for x in boxes(pdf, n-1)): continue  # continuation, stitched below
        im = render(n).crop((int(b[0]*s), int(b[1]*s), int(b[2]*s), int(b[3]*s)))
        if b[3] >= 790:
            nb = [x for x in boxes(pdf, n+1) if x[1] <= 46]
            if nb:
                x = nb[0]; im2 = render(n+1).crop((int(x[0]*s), int(x[1]*s), int(x[2]*s), int(x[3]*s)))
                W = Image.new("RGB", (im.width, im.height+im2.height), "white"); W.paste(im, (0, 0)); W.paste(im2, (0, im.height)); im = W
        res.append(im)
    return res

def upload(name, im):
    cache = json.loads(CACHE.read_text()) if CACHE.exists() else {}
    if name not in cache:
        f = TMP/name; im.save(f)
        out = subprocess.run(["lovable-assets", "create", "--file", str(f), "--filename", name], capture_output=True, text=True, check=True).stdout
        cache[name] = json.loads(out)["url"]; CACHE.write_text(json.dumps(cache, indent=1))
    return cache[name]

def section(key, pdf):
    lines = SRC.read_text().splitlines()
    a = next(i for i, l in enumerate(lines) if PAGES[key][0](l)); b = next(i for i, l in enumerate(lines) if i > a and PAGES[key][1](l))
    seg = lines[a:b]
    while seg and re.match(r"^\*\*(You said|ChatGPT said):\*\*$|^\s*$", seg[-1]): seg.pop()
    # page of each line
    page = None; first = next((int(m.group(1)) for l in lines[:a][::-1] if (m := re.match(r"## Page (\d+)$", l))), 1)
    page = first; out = []; placed = set(); i = 0
    used = {}
    def fig(n, k, im): return f'\n<figure class="gm-fig"><img src="{upload(f"pedigree-p{n:02d}-{k+1}.png", im)}" alt="Pedigree diagram" loading="lazy"/></figure>\n'
    def pics(n):
        cs = crops(pdf, n); k = used.get(n, 0)
        if k >= len(cs): return ""
        used[n] = k + 1
        return fig(n, k, cs[k])
    def rest(n):
        cs = crops(pdf, n); k = used.get(n, 0)
        if not k or k >= len(cs): return ""
        used[n] = len(cs)
        return "".join(fig(n, j, cs[j]) for j in range(k, len(cs)))
    in_diag = False
    while i < len(seg):
        l = seg[i]; m = re.match(r"## Page (\d+)$", l)
        if m: out.append(rest(page)); page = int(m.group(1)); i += 1; continue
        if l.startswith("```mermaid"):
            j = i+1
            while not seg[j].startswith("```"): j += 1
            out.append(pics(page)); i = j+1; continue
        if re.match(r"^(icon|drawing|illustration|photo):", l):
            out.append(pics(page)); i += 1; continue
        if used.get(page) and (re.match(r"^\s*- \*\*[IV]+\w*:\*\*", l) or (l.strip() and not re.match(r"^\s*(#|-|\*|\d+\.|<|\|)", l) and len(l.split()) <= 8 and not l.rstrip().endswith((".", ":", "?", ")")) and not l.startswith(("**", "*Example")))):
            i += 1; continue
        if re.match(r"^\*\*(You said|ChatGPT said):\*\*$", l) or l.strip() in ("how a pedigree is drawn...",): i += 1; continue
        out.append(l.replace("<u>", "").replace("</u>", "").replace(" ↗", "")); i += 1
    out.append(rest(page)); md = "\n".join(out)
    md = re.sub(r"^(#+) \*\*(.*?)\*\*\s*$", r"\1 \2", md, flags=re.M)
    return md

LABEL = re.compile(r"^<p>([^<]{1,60})</p>$")
def tidy(body):
    """Diagram labels left as one-line paragraphs directly beside a figure belong to the picture: drop them."""
    parts = body.split("\n"); keep = []
    for k, p in enumerate(parts):
        near = any("gm-fig" in q for q in parts[max(0, k-3):k+4])
        m = LABEL.match(p.strip())
        if near and m and len(m.group(1).split()) <= 6 and not m.group(1).rstrip().endswith((".", ":", "?")): continue
        keep.append(p)
    return "\n".join(keep)

def build(key, pdf):
    old = (R/f"public/chat-guides/genetics-master-{key}.html").read_text()
    style = old[:old.find("<article")]
    body = markdown.markdown(section(key, pdf), extensions=["tables", "sane_lists", "md_in_html"])
    body = re.sub(r"<h2>(.*?)</h2>", r'<h2 class="gm-h2">\1</h2>', body)
    body = re.sub(r"<h3>(.*?)</h3>", r'<h3 class="gm-h3">\1</h3>', body)
    body = re.sub(r"<table>", '<div class="genetics-table-scroll"><table>', body).replace("</table>", "</table></div>")
    body = tidy(body)
    pat = re.compile(r'</tbody>\s*</table></div>\s*<div class="genetics-table-scroll"><table>\s*(?:<tbody>)?((?:(?!<thead>).)*?)</table></div>', re.S)
    while (m := pat.search(body)) and "<th" not in m.group(1):
        body = body[:m.start()] + m.group(1).replace("</tbody>", "") + "</tbody></table></div>" + body[m.end():]
    kick, title, nav = TITLES[key]
    extra = ".gm th{padding:.5rem .6rem;border:1px solid var(--border);background:var(--secondary);text-align:left}.gm tr:first-child td{font-weight:400;background:none}.gm-fig img{max-width:640px;background:#fff}\n"
    style = style.replace("</style>", extra + "</style>", 1)
    return f'{style}<article class="genetics-guide gm"><p class="gm-kicker">Genetics &amp; Genomics · {kick}</p><h1>{title}</h1>{body}<p class="gm-nav">{nav}</p></article>'

if __name__ == "__main__":
    pdf = pdfplumber.open(PDF)
    for key in PAGES:
        dst = R/f"public/chat-guides/genetics-master-{key}.html"
        bak = R/f"drafts/chat-extracts/guides-backup/genetics-master-{key}-before-pedigree-rebuild-2026-12-09.html"
        if not bak.exists(): bak.write_text(dst.read_text())
        dst.write_text(build(key, pdf)); print("wrote", dst)
