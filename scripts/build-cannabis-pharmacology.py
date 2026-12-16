#!/usr/bin/env python3
"""Deterministic: owner's ChatGPT cannabinoid pharmacology chapter (parsed PDF markdown) -> styled guide HTML.
Drops only the prompt, page markers, picture descriptions, OCR fragments and app chrome; brands -> generic."""
import re, html, pathlib, importlib.util, markdown
ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("cz", ROOT/"scripts/build-cannabis-chapter.py"); cz = importlib.util.module_from_spec(spec); spec.loader.exec_module(cz)
SRC = ROOT/"drafts/chat-extracts/cannabis/pharmacology-source.md"
OUT = ROOT/"public/chat-guides/cannabis-pharmacology.html"
BACKUP = ROOT/"drafts/chat-extracts/guides-backup/cannabis-pharmacology-before-rebuild-2026-12-09.html"
DROP = re.compile(r"^(icon|photo|drawing|illustration):|^Worked for|^\*\*(You said|ChatGPT said):\*\*|Copy consultation checklist|^(BODY’S ENDOCANNABINOID SYSTE|Endocannabinoid system CB<sub>)")
OCR_JUNK = range(115, 131)  # garbled immune-cell figure labels and their duplicate captions (source lines)

def flow(block):
    labels = {}
    for m in re.finditer(r'(\w+)\["([^"]+)"\]', block): labels[m.group(1)] = m.group(2).replace("<br/>", " · ")
    steps = [labels[k] for k in labels]
    return '<div class="cz-flow">' + '<span class="cz-arr">→</span>'.join(f"<span>{html.escape(s)}</span>" for s in steps) + "</div>\n"

def source():
    lines = SRC.read_text().splitlines()
    start = next(i for i, l in enumerate(lines) if l.startswith("# Medicinal cannabis"))
    end = next(i for i, l in enumerate(lines) if l.startswith("### Extracted images"))
    out, page, i = [], 1, start
    while i < end:
        l = lines[i]
        if l.startswith("```mermaid"):
            j = i + 1
            while not lines[j].startswith("```"): j += 1
            out.append(flow("\n".join(lines[i+1:j]))); i = j + 1; continue
        m = re.match(r"## Page (\d+)$", l)
        if m: out.append(f"@@PAGE{m.group(1)}@@"); i += 1; continue
        if (i + 1) in OCR_JUNK or DROP.search(l): i += 1; continue
        l = re.sub(r"\s*(🍁 )?[A-Z][\w .]+ \+\d+$", "", l) if re.search(r"\+\d+$", l) else l
        out.append(l.replace("<u>", "").replace("</u>", "").replace(" ↗", "")); i += 1
    md = "\n".join(out)
    md = re.sub(r"^(#+) \*\*(.*?)\*\*\s*$", r"\1 \2", md, flags=re.M)
    return cz.debrand(md)

def build():
    md = source().replace("- [ ] ", "- ☐ ")
    body = markdown.markdown(md, extensions=["tables", "sane_lists", "md_in_html"])
    old = BACKUP.read_text()
    pics = {}
    for m in re.finditer(r'src="([^"]+cannabis-pharmacology-p(\d{3})-(\d{3})\.jpg)"', old):
        pics.setdefault(int(m.group(2)), []).append(m.group(1))
    def page(m):
        n = int(m.group(1)); us = pics.get(n, [])
        if not us: return ""
        cls = "cz-grid" if len(us) > 1 else "cz-one"
        return f'<div class="{cls}">' + "".join(f'<figure class="cz-fig"><img src="{u}" alt="" loading="lazy"/></figure>' for u in us) + "</div>"
    body = re.sub(r"(<p>)?@@PAGE(\d+)@@(</p>)?", lambda m: page(re.match(r".*?(\d+)", m.group(2))), body)
    body = body.replace("<table>", '<div class="cz-tw"><table>').replace("</table>", "</table></div>")
    # rejoin tables split by a page break (continuation has no header row); pictures move below
    pat = re.compile(r'</tbody>\s*</table></div>\s*((?:<div class="cz-(?:grid|one)">(?:(?!</div>).)*</div>\s*)*)<div class="cz-tw"><table>\s*(?:<tbody>)?((?:(?!<thead>).)*?)</table></div>', re.S)
    while True:
        m = pat.search(body)
        if not m or "<th" in m.group(2): break
        rows = m.group(2).replace("</tbody>", "")
        body = body[:m.start()] + rows + "</tbody></table></div>" + m.group(1) + body[m.end():]
    # split into the two parts; number sections
    part2 = body.find("<h2>Stereoselective and allosteric receptor interactions</h2>")
    a, b = body[:part2], body[part2:]
    def secs(t, pre):
        def h2(m):
            x = m.group(1); n = re.match(r"(\d+)\. ", x)
            if not n: return f'<h3 class="cz-sub3">{x}</h3>'
            return f'</section><section class="cz-sec" id="{pre}{n.group(1)}"><h2><span class="cz-num">{n.group(1)}</span>{x[len(n.group(0)):]}</h2>'
        return re.sub(r"<h2>(.*?)</h2>", h2, t)
    a = re.sub(r"^<h1>(.*?)</h1>\s*<h2>(.*?)</h2>", r'<header class="cz-hero"><div class="cz-kicker">Cannabis Medicine</div><div class="cz-title">\1</div><div class="cz-sub">\2</div></header><section class="cz-sec">', a, flags=re.S)
    a = secs(a, "s"); b = secs(b.replace("<h2>Stereoselective and allosteric receptor interactions</h2>", ""), "r")
    toc = lambda t, pre: "".join(f'<li><a href="#{pre}{n}">{html.escape(re.sub("<[^>]+>", "", x))}</a></li>' for n, x in re.findall(rf'id="{pre}(\d+)"><h2><span class="cz-num">\d+</span>(.*?)</h2>', t))
    nav = ('<nav class="cz-toc"><div class="cz-toc-h">Contents</div><ol>' + toc(a, "s") + '</ol><div class="cz-toc-h" style="margin-top:10px">Part B · Stereoselective and allosteric receptor interactions</div><ol>' + toc(b, "r") + "</ol></nav>")
    a = a.replace('<section class="cz-sec">', nav + '<section class="cz-sec">', 1)
    b = '</section><div class="cz-part">Part B · Stereoselective and allosteric receptor interactions</div><section class="cz-sec">' + b
    body = a + b + "</section>"
    body = re.sub(r'(<h2><span class="cz-num">14</span>Cannabinoid hyperemesis.*?)(?=</section>)', r'\1', body, flags=re.S)
    body = re.sub(r'<ul>(\s*<li>☐)', r'<ul class="cz-check">\1', body)
    body = re.sub(r"<section class=\"cz-sec\">\s*</section>", "", body)
    return cz.STYLE + EXTRA + '<div class="cz">' + body + "</div>\n"

EXTRA = """<style>
.cz-flow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0}
.cz-flow span:not(.cz-arr){background:#e7f4ee;border:1px solid #1f6b4a;border-radius:10px;padding:8px 12px;font-size:.9rem;color:#14523a;font-weight:600}
.cz-arr{color:#a24a24;font-weight:800;font-size:1.2rem}
.cz-sub3{color:#a24a24 !important}
.cz-one{max-width:420px;margin:12px auto}.cz-one img{height:auto !important;max-height:340px}
.cz-part{background:#1e2a44;color:#fff;font-weight:800;font-size:1.25rem;border-radius:12px;padding:14px 18px;margin:36px 0 8px}
.cz h4{color:#1f6b4a;margin:12px 0 4px}
</style>
"""
if __name__ == "__main__":
    OUT.write_text(build()); print("wrote", OUT)
