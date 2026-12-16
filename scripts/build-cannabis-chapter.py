#!/usr/bin/env python3
"""Deterministic: owner's ChatGPT cannabis chapter (markdown) -> styled guide HTML.
Words kept; brand names swapped for generic names (owner rule). Owner pictures re-placed."""
import re, html, pathlib, markdown
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT/"drafts/chat-extracts/cannabis/ten-indications-source.md"
OUT = ROOT/"public/chat-guides/cannabis-ten-indications.html"
BACKUP = ROOT/"drafts/chat-extracts/guides-backup/cannabis-ten-indications-before-rebuild-2026-12-09.html"
BRANDS = [(r"\bSativex\b", "nabiximols oromucosal spray"), (r"\bEpidyolex\b", "purified cannabidiol oral solution"),
          (r"\bMarinol\b", "dronabinol capsules"), (r"\bCesamet\b", "nabilone capsules")]

def debrand(t):
    for a, b in BRANDS: t = re.sub(a, b, t, flags=re.I)
    # collapse "nabiximols oromucosal spray (nabiximols)" style duplication
    return re.sub(r"(nabiximols oromucosal spray) \(nabiximols\)", r"\1", t)

def pics():
    old = BACKUP.read_text()
    urls = {m.group(1).split("/")[-1].removeprefix("cannabis-ten-indications-").removesuffix(".jpg"): m.group(1)
            for m in re.finditer(r'src="([^"]+)"', old)}
    return urls

def fig(u, cap): return f'<figure class="cz-fig"><img src="{u}" alt="{html.escape(cap)}" loading="lazy"/><figcaption>{cap}</figcaption></figure>'

EVID = [("Established", "ev-hi"), ("Supported", "ev-mid"), ("Modest", "ev-mid"), ("Emerging", "ev-low"),
        ("Limited", "ev-low"), ("Insufficient", "ev-no"), ("Investigational", "ev-no")]

def build():
    md = debrand(SRC.read_text())
    md = md.replace("- [ ] ", "- ☐ ")
    body = markdown.markdown(md, extensions=["tables", "sane_lists"])
    P = pics()
    # evidence badges in table cells of section 1 and section-4 cards
    def badge(m):
        cell = m.group(1)
        for k, c in EVID:
            if cell.startswith(k): return f'<td><span class="ev {c}">{k}</span>{cell[len(k):]}</td>'
        return m.group(0)
    sec1 = re.search(r"(<h2>1\..*?)(<h2>2\.)", body, re.S)
    body = body.replace(sec1.group(1), re.sub(r"<td>([^<]*)</td>(?=\s*</tr>)", badge, sec1.group(1)))
    # contents
    toc = []
    def h2(m):
        t = m.group(1); n = re.match(r"(\d+)\.", t)
        if not n: return m.group(0)
        toc.append((n.group(1), t)); return f'</section><section class="cz-sec" id="s{n.group(1)}"><h2><span class="cz-num">{n.group(1)}</span>{t[len(n.group(1))+1:].strip()}</h2>'
    body = re.sub(r"<h2>(.*?)</h2>", h2, body)
    def h3(m):
        t = m.group(1); n = re.match(r"4\.(\d+) ", t)
        if not n: return f"<h3>{t}</h3>"
        return f'</div><div class="cz-card" id="i{n.group(1)}"><h3><span class="cz-ind">Indication {n.group(1)}</span>{t[len(n.group(0)):]}</h3>'
    body = re.sub(r"<h3>(.*?)</h3>", h3, body)
    body = body.replace('<section class="cz-sec" id="s5">', '</div><section class="cz-sec" id="s5">', 1)
    body = body.replace('</div><div class="cz-card" id="i1">', '<div class="cz-card" id="i1">', 1)
    # title block
    body = re.sub(r"^<h1>(.*?)</h1>\s*<h2>(.*?)</h2>\s*<p><strong>(.*?)</strong></p>",
                  r'<header class="cz-hero"><div class="cz-kicker">Cannabis Medicine</div><div class="cz-title">\1</div><div class="cz-sub">\2</div><div class="cz-meta">\3</div></header><section class="cz-sec">', body, flags=re.S)
    body = body.replace("</section>", "", 1) if body.count("<section") < body.count("</section>") else body
    body += "</section>"
    # callouts
    body = re.sub(r"<p><strong>(Clinical use notice:)</strong>(.*?)</p>", r'<div class="cz-box cz-warn"><strong>\1</strong>\2</div>', body, flags=re.S)
    body = re.sub(r"<p><strong>(Volume \(mL\).*?)</strong></p>", r'<div class="cz-formula">\1</div>', body)
    body = re.sub(r'(<h3>Cannabinoid hyperemesis syndrome</h3>\s*<p>.*?</p>)', r'<div class="cz-box cz-warn">\1</div>', body, flags=re.S)
    body = re.sub(r'(<p><strong>(Monitoring|Stopping criteria|Clinical approach|Place in treatment):</strong>.*?</p>)', r'<div class="cz-key">\1</div>', body, flags=re.S)
    body = re.sub(r'<strong>(Mechanism of action|Proposed mechanism|Common clinical presentations|Clinical manifestations|Example conservative adult titration):</strong>', r'<strong class="cz-lab">\1:</strong>', body)
    # pathway (section 12 ordered list) -> cascade
    body = re.sub(r'(id="s12">.*?)<ol>(.*?)</ol>', lambda m: m.group(1) + '<ol class="cz-cascade">' + m.group(2) + "</ol>", body, count=1, flags=re.S)
    body = re.sub(r'(id="s13">.*?)<ul>', r'\1<ul class="cz-check">', body, count=1, flags=re.S)
    body = re.sub(r'(id="s14">.*?</h2>)(.*?)(</section>)', r'\1<div class="cz-box cz-safe">\2</div>\3', body, count=1, flags=re.S)
    body = body.replace("<table>", '<div class="cz-tw"><table>').replace("</table>", "</table></div>")
    # pictures
    S = lambda k, c: fig(P[k], c)
    body = re.sub(r'(<p><strong>CBD — Cannabidiol:)', S("p002-001", "Cannabidiol (CBD)") .replace("cz-fig", "cz-fig cz-mol") + r"\1", body, count=1)
    body = re.sub(r'(<p><strong>CBN — Cannabinol:)', S("p002-002", "Cannabinol (CBN)").replace("cz-fig", "cz-fig cz-mol") + r"\1", body, count=1)
    body = re.sub(r'(<p><strong>CBG — Cannabigerol:.*?</p>)', r"\1" + S("p003-003", "Cannabigerol (CBG)").replace("cz-fig", "cz-fig cz-mol"), body, count=1, flags=re.S)
    grid = '<div class="cz-grid">' + "".join(S(k, c) for k, c in [("p003-004", "Capsules"), ("p003-005", "Oral oil"), ("p003-006", "Oromucosal spray"),
            ("p003-007", "Purified CBD oral solution"), ("p003-008", "Dried flower"), ("p003-009", "Topical preparation")]) + "</div>"
    body = re.sub(r'(id="s3">.*?</h2>)', lambda m: m.group(1) + grid, body, count=1, flags=re.S)
    body = re.sub(r'(id="i4"><h3>.*?</h3>)', lambda m: m.group(1) + S("p008-010", "Nabiximols oromucosal spray").replace("cz-fig", "cz-fig cz-side"), body, count=1, flags=re.S)
    body = re.sub(r'(id="i5"><h3>.*?</h3>)', lambda m: m.group(1) + S("p009-011", "Purified cannabidiol oral solution 100 mg/mL").replace("cz-fig", "cz-fig cz-side"), body, count=1, flags=re.S)
    nav = '<nav class="cz-toc"><div class="cz-toc-h">Contents</div><ol>' + "".join(f'<li><a href="#s{n}">{html.escape(t[len(n)+1:].strip())}</a></li>' for n, t in toc) + "</ol></nav>"
    body = body.replace('<section class="cz-sec">', nav + '<section class="cz-sec">', 1)
    return STYLE + '<div class="cz">' + body + "</div>\n"

STYLE = """<style>
.cz{--n:#1e2a44;--g:#1f6b4a;--r:#a24a24;--m:#e7f4ee;--s:#f4f6fa;line-height:1.6;color:#1f2533}
.cz h2,.cz h3{scroll-margin-top:80px}
.cz-hero{background:linear-gradient(135deg,#1e2a44,#1f6b4a);color:#fff;border-radius:14px;padding:28px 24px;margin:0 0 20px}
.cz-kicker{font-size:.75rem;letter-spacing:.12em;text-transform:uppercase;opacity:.8}
.cz-title{font-size:1.9rem;font-weight:800;line-height:1.2;margin:.3rem 0}
.cz-sub{font-size:1.1rem;opacity:.95}.cz-meta{font-size:.85rem;opacity:.75;margin-top:.5rem}
.cz-toc{background:var(--s);border:1px solid #dfe4ee;border-radius:12px;padding:14px 18px;margin:0 0 24px}
.cz-toc-h{font-weight:700;color:var(--n);margin-bottom:6px}
.cz-toc ol{columns:2;column-gap:28px;margin:0;padding-left:1.3rem;font-size:.92rem}
.cz-toc a{color:var(--g);text-decoration:none}.cz-toc a:hover{text-decoration:underline}
.cz-sec{margin:0 0 30px}
.cz-sec>h2{display:flex;align-items:center;gap:10px;font-size:1.35rem;color:var(--n);border-bottom:3px solid var(--g);padding-bottom:6px;margin:28px 0 14px}
.cz-num{background:var(--g);color:#fff;border-radius:999px;min-width:2rem;height:2rem;display:inline-flex;align-items:center;justify-content:center;font-size:1rem;flex-shrink:0}
.cz h3{color:var(--r);font-size:1.12rem;margin:18px 0 8px}
.cz-card{border:1px solid #dfe4ee;border-left:6px solid var(--g);border-radius:12px;padding:6px 18px 12px;margin:18px 0;background:#fff;overflow:hidden}
.cz-card h3{display:flex;flex-direction:column;color:var(--n);font-size:1.25rem}
.cz-ind{font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;color:var(--g);font-weight:700}
.cz-lab{color:var(--g)}
.cz-key{background:var(--m);border-radius:8px;padding:2px 12px;margin:8px 0}
.cz-key p{margin:6px 0}.cz-key strong{color:var(--g)}
.cz-tw{overflow-x:auto;margin:12px 0}
.cz table{border-collapse:collapse;width:100%;font-size:.92rem}
.cz th{background:var(--n);color:#fff;text-align:left;padding:8px 10px;font-weight:600}
.cz td{border-bottom:1px solid #e3e7ef;padding:7px 10px;vertical-align:top}
.cz tr:nth-child(even) td{background:var(--s)}
.ev{display:inline-block;border-radius:999px;padding:1px 9px;font-size:.78rem;font-weight:700;margin-right:6px}
.ev-hi{background:#1f6b4a;color:#fff}.ev-mid{background:#cfe9db;color:#14523a}.ev-low{background:#f6e0d4;color:#8a3b1c}.ev-no{background:#e6e8ee;color:#4a5263}
.cz-box{border-radius:10px;padding:12px 16px;margin:14px 0}
.cz-warn{background:#fbece6;border-left:5px solid var(--r)}.cz-warn h3{margin-top:0}
.cz-safe{background:var(--m);border-left:5px solid var(--g)}
.cz-formula{background:var(--n);color:#fff;text-align:center;font-size:1.15rem;font-weight:700;border-radius:10px;padding:12px;margin:12px 0}
.cz-cascade{list-style:none;counter-reset:c;padding:0;margin:12px 0}
.cz-cascade li{counter-increment:c;position:relative;background:#fff;border:1px solid #dfe4ee;border-left:5px solid var(--g);border-radius:10px;padding:10px 14px 10px 50px;margin:0 0 26px}
.cz-cascade li::before{content:counter(c);position:absolute;left:12px;top:9px;background:var(--g);color:#fff;border-radius:999px;width:26px;height:26px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:.85rem}
.cz-cascade li:not(:last-child)::after{content:"↓";position:absolute;left:50%;bottom:-25px;color:var(--g);font-size:1.2rem;font-weight:700}
.cz-check{list-style:none;padding:0;columns:2;column-gap:24px}
.cz-check li{break-inside:avoid;padding:5px 0;border-bottom:1px dashed #dfe4ee}
.cz-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:12px 0}
.cz-fig{margin:0;text-align:center}.cz-fig img{width:100%;height:150px;object-fit:contain;background:#fff;border:1px solid #e3e7ef;border-radius:10px}
.cz-fig figcaption{font-size:.8rem;color:#4a5263;margin-top:4px}
.cz-mol{float:right;width:170px;margin:0 0 10px 16px}.cz-mol img{height:110px}
.cz-side{float:right;width:190px;margin:0 0 10px 16px}
@media (max-width:640px){.cz-toc ol,.cz-check{columns:1}.cz-grid{grid-template-columns:repeat(2,1fr)}.cz-mol,.cz-side{float:none;width:auto;margin:10px auto;max-width:240px}.cz-title{font-size:1.5rem}}
@media print{.cz-hero{background:#1e2a44}.cz-card{break-inside:avoid}}
</style>
"""
if __name__ == "__main__":
    OUT.write_text(build()); print("wrote", OUT)
