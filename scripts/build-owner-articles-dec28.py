#!/usr/bin/env python3
"""Owner articles uploaded 28 Dec 2026 -> public/chat-guides (deterministic; copies the owner's words).
Sources: drafts/chapter-sources/owner-dec28/*.txt (pasted chat text: one table cell per blank-line-separated block).
Dropped: the owner's prompt lines, chat remarks addressed to the owner, web-search picture captions and picture-only labels.
Run from the project root: python3 scripts/build-owner-articles-dec28.py"""
import html, json, re, sys
from pathlib import Path

SRC = Path("drafts/chapter-sources/owner-dec28")
OUT = Path("public/chat-guides")
esc = html.escape

STYLE = ("<style>.oa-doc .oa-t{border-collapse:collapse;font-size:14px;width:100%}.oa-doc .oa-t td,.oa-doc .oa-t th{border:1px solid #c9d6cf;padding:6px 9px;vertical-align:top}"
         ".oa-doc .oa-t th{background:#e6f1ec;color:#14532d;text-align:left}.oa-doc .oa-t td:first-child{font-weight:700;color:#1e3a5f}"
         ".oa-doc tr.oa-urgent td:first-child{color:#a3162e;border-left:5px solid #a3162e}.oa-doc .oa-flag{color:#a3162e;font-weight:800}"
         ".oa-doc .oa-note{border-left:5px solid #0f766e;background:#f1f8f7;border-radius:8px;padding:.55em .9em;margin:.8em 0}"
         ".oa-doc .oa-warn{border-left:5px solid #a3162e;background:#fdf2f4;border-radius:8px;padding:.55em .9em;margin:.8em 0}"
         ".oa-doc .oa-src{display:block;font-size:.85em;color:#555;font-style:italic;margin-top:.2em}.oa-doc .oa-lead{font-weight:600;color:#5b3d8c}"
         ".oa-doc ul.oa-pearls{padding-left:1.2em}.oa-doc ul.oa-pearls li{margin:.35em 0}</style>")

def blocks(name):
    t = (SRC / f"{name}.txt").read_text(encoding="utf8").replace("\r", "")
    return [[l.strip() for l in b.split("\n") if l.strip()] for b in re.split(r"\n\s*\n", t.strip())]

SEC = re.compile(r"^(\d+)\. (.{3,90})$")
# Citation chips pasted from the chat interface: a source name, sometimes followed by "+N".
CHIPS = {"nature.com", "theromefoundation.org", "kdigo.org", "AJMC", "Asthma and COPD", "medsinfo.com.au", "jacc.org", "Therapeutic Goods Administration (TGA)",
         "www1.racgp.org.au", "Early pregnancy bleeding", "Merck Manual Professional Edition"}
# Web-search picture captions (not the owner's or the article's words).
CAPTIONS = {"Atrophic Glossitis • The Blood Project", "Vanliga orala slemhinneförändringar - Tandläkartidningen.se", "Лечение койлонихии в Москве. Клиника подологии Меднейл",
            "Manchas de Bitot: o que são, sintomas, causas e tratamento - Tua Saúde", "Neuro - PNS Neuropathies Flashcards | Quizlet", "Ecchymosis, elderly bleeding on her arm after taking aspirin.",
            "Imaging of Musculoskeletal Disorders -  Other metabolic bone disease", "Imaging of Musculoskeletal Disorders - Other metabolic bone disease",
            "“Psoriasis Uncovered: Breaking Myths and Embracing Solutions”", "What Is Nummular Eczema?", "Tropical Fungal Infections MCQs for NEET-PG 2026 | 10+ Questions – Oncourse AI",
            "Especialista recuerda que no todas las conjuntivitis requieren el mismo tratamiento - Infobae", "Full article: Current standardized therapeutic approach for uveitis in Japan",
            "Emergency management: angle-closure glaucoma | Community Eye Health Journal", "Kawasaki-Syndrom: Kennen Sie die Symptome? | Medscape", "Scarlet Fever | Medical Point",
            "Parvovirus B19-Infektion (Ringelröteln) in der Schwangerschaft – Labor Enders", "Gout in the left big toe", "Septic Arthritis - MEDizzy"}
# Labels of pictures that were not part of the paste (mimics article only); a label with no picture is not shown.
PICTURE_LABELS = {"Psoriasis", "Discoid eczema", "Tinea corporis", "Conjunctivitis", "Anterior uveitis", "Acute angle closure", "Kawasaki disease", "Scarlet fever", "Slapped-cheek syndrome"}

dropped, kept = [], []

def is_chip(b):
    return (len(b) == 2 and re.fullmatch(r"\+\d+", b[1])) or (len(b) == 1 and b[0] in CHIPS)

# Chips that are fragments of a link title rather than a source name: recorded in the audit, not shown.
VAGUE_CHIPS = {"2023", "acute"}
chips_seen = []
def chip_text(b):
    chips_seen.append({"source": b[0], "further_unnamed_sources": int(b[1][1:]) if len(b) == 2 else 0, "shown": b[0] not in VAGUE_CHIPS})
    return None if b[0] in VAGUE_CHIPS else b[0]

def emph(text):
    """Bold the leading condition label of each clause ("ACS: ... GORD: ...")."""
    s = esc(text)
    s = re.sub(r"(^|(?<=[.;] ))([A-Z][A-Za-z0-9/\-–’'&; ]{1,44}?):(?= )", lambda m: f"{m.group(1)}<strong>{m.group(2)}:</strong>", s)
    return s.replace("🚩", '<span class="oa-flag" title="Potentially time-critical">🚩</span>')

def table(headers, rows):
    kept.extend(c for r in rows for c in r)
    h = "".join(f"<th>{esc(x)}</th>" for x in headers)
    body = ""
    for r in rows:
        cls = ' class="oa-urgent"' if "🚩" in r[0] else ""
        body += f"<tr{cls}>" + "".join(f"<td>{emph(c) if i else esc(c).replace('🚩', '<span class=\"oa-flag\" title=\"Potentially time-critical\">🚩</span>')}</td>" for i, c in enumerate(r)) + "</tr>"
    return f'<div class="table-scroll"><table class="oa-t"><thead><tr>{h}</tr></thead><tbody>{body}</tbody></table></div>'

def note(text, src=None, warn=False):
    kept.append(text)
    s = f'<span class="oa-src">Source cited in the article: {esc(src)}</span>' if src else ""
    return f'<div class="{"oa-warn" if warn or text.startswith("Important") else "oa-note"}"><p>{emph(text)}</p>{s}</div>'

def split_sections(bl, start):
    """-> [(number, title, [cells])]; a block may hold "heading / first cell" or "previous note / heading / first cell"."""
    secs, pre = [], []
    for b in bl[start:]:
        idx = next((i for i, l in enumerate(b) if SEC.match(l)), None)
        if idx is not None and (not secs or int(SEC.match(b[idx]).group(1)) == int(secs[-1][0]) + 1):
            for l in b[:idx]: (secs[-1][2] if secs else pre).append([l])
            m = SEC.match(b[idx]); secs.append((m.group(1), m.group(2), []))
            for l in b[idx + 1:]: secs[-1][2].append([l])
        else:
            (secs[-1][2] if secs else pre).append(b)
    return pre, secs

def clean(cells):
    """Remove picture captions and picture-only labels; keep chips as blocks for the caller."""
    out = []
    for b in cells:
        if len(b) == 1 and b[0] in CAPTIONS: dropped.append(("picture caption", b[0])); continue
        if len(b) == 1 or is_chip(b): out.append(b); continue
        for l in b:
            if l in CAPTIONS: dropped.append(("picture caption", l))
            else: out.append([l])
    return out

def std_section(cells, ncols, headers=None):
    """Header row (unless given), rows of ncols cells, then trailing notes each optionally followed by a source chip."""
    cells = clean(cells)
    tail = []
    # peel trailing notes: [note, chip] pairs and a final lone note left over by the column count
    while cells and is_chip(cells[-1]):
        chip = cells.pop(); n = cells.pop()
        tail.insert(0, (n[0], chip_text(chip)))
    flat = [c[0] for c in cells]
    assert all(len(c) == 1 for c in cells), cells
    if headers is None: headers, flat = flat[:ncols], flat[ncols:]
    extra = len(flat) % ncols
    lone = flat[len(flat) - extra:] if extra else []
    flat = flat[:len(flat) - extra] if extra else flat
    rows = [flat[i:i + ncols] for i in range(0, len(flat), ncols)]
    htmlx = table(headers, rows)
    for n in lone: htmlx += note(n)
    for n, s in tail: htmlx += note(n, s)
    return htmlx, len(rows)

def page(title, lead, intro_html, secs_html, toc):
    nav = '<nav class="toc"><p><strong>Contents</strong></p><ol>' + "".join(f'<li><a href="#s{n}">{esc(t)}</a></li>' for n, t in toc) + "</ol></nav>"
    return f'{STYLE}\n<div class="oa-doc">\n<h2 id="top">{esc(title)}</h2>\n' + (f'<p class="oa-lead">{esc(lead)}</p>\n' if lead else "") + intro_html + "\n" + nav + "\n" + secs_html + "\n</div>\n"

def h(n, t): return f'<h2 id="s{n}">{esc(n)}. {esc(t)}</h2>'
report = {}

# ---------- 1. Drug-induced nutritional deficiencies ----------
bl = blocks("deficiencies")
dropped.append(("owner prompt", bl[0][0]))
title, intro = bl[0][1], bl[0][2]; kept.append(intro)
_, secs = split_sections(bl, 1)
out, toc, counts = "", [], {}
for n, t, cells in secs:
    toc.append((n, f"{n}. {t}")); out += h(n, t)
    if n == "1": x, c = std_section(cells, 4)
    elif n in "234": x, c = std_section(cells, 3)
    elif n == "5": x, c = std_section(cells, 2, ["Mechanism", "Medicines"])
    elif n in ("6", "8"): x, c = std_section(cells, 2)
    elif n == "7": x, c = std_section(cells, 2, ["Clinical sign", "Deficiency to consider"])
    else:  # 9: pearls, each optionally followed by a source chip; the placement remark is a chat line
        items = []
        for b in clean(cells):
            if is_chip(b): items[-1] = (items[-1][0], chip_text(b))
            elif b[0].startswith("Suggested GP Atlas placement"): dropped.append(("chat remark", b[0]))
            else: items.append((b[0], None))
        kept.extend(i[0] for i in items)
        x = '<ul class="oa-pearls">' + "".join(f"<li>{emph(a)}" + (f'<span class="oa-src">Source cited in the article: {esc(s)}</span>' if s else "") + "</li>" for a, s in items) + "</ul>"; c = len(items)
    counts[f"{n}. {t}"] = c; out += x
see = '<div class="oa-note"><p><strong>See also:</strong> <a href="/guide/drug-interactions-food-timing">Drug interactions and timing of medicines with food</a> · <a href="/guide/nutrition-rehabilitation-handbook">Therapeutic Nutrition handbook</a> · <a href="/guide/therapeutic-diets-volume-2">Therapeutic Diets, Volume 2</a></p></div>'
(OUT / "drug-induced-nutritional-deficiencies.html").write_text(page(title, None, f"<p>{esc(intro)}</p>", out + see, toc), encoding="utf8")
report["drug-induced-nutritional-deficiencies"] = counts

# ---------- 2. Modern disease nomenclature ----------
bl = blocks("nomenclature")
dropped.append(("owner prompt", bl[0][0]))
title, lead, intro, search_note = bl[0][1], bl[0][2], bl[0][3], bl[1][0]
kept.extend([intro, search_note])
_, secs = split_sections(bl, 2)
out, toc, counts, important = "", [], {}, None
for n, t, cells in secs:
    toc.append((n, f"{n}. {t}")); out += h(n, t)
    if n == "15":  # closing chat proposal and the owner's "push" are dropped; the Important note moves to the top
        i = next(k for k, b in enumerate(cells) if b[0].startswith("Recommended nomenclature format"))
        for b in cells[i:]:
            if b[0].startswith("Important:"): important = b[0]
            else: dropped.extend(("owner prompt" if l == "push" else "chat remark", l) for l in b)
        cells = cells[:i]
    if n == "4":  # second small table: the steatotic liver disease classification
        i = next(k for k, b in enumerate(cells) if b[0] == "Updated fatty liver classification")
        sub = cells[i:]; cells = cells[:i]
        x, c = std_section(cells, 2)
        flat = [l for b in sub for l in b]
        sub_title, last = flat[0], flat[-1]
        rows = [flat[k:k + 2] for k in range(1, len(flat) - 1, 2)]
        kept.append(sub_title)
        x += f"<h3>{esc(sub_title)}</h3>" + table(["Term", "Meaning"], rows) + note(last); c += len(rows)
    elif n == "1":  # two closing notes, each with its source
        x, c = std_section(cells, 3)
    else: x, c = std_section(cells, 2)
    counts[f"{n}. {t}"] = c; out += x
assert important
intro_html = f"<p>{esc(intro)}</p><p>{esc(search_note)}</p>" + note(important, warn=True)
see = '<div class="oa-note"><p><strong>See also:</strong> <a href="/guide/medical-pronunciation">Medical Pronunciation Handbook – difficult terms and eponyms</a> · <a href="/guide/clinical-mimics-masqueraders">Clinical Mimics and Masqueraders</a></p></div>'
(OUT / "modern-disease-nomenclature.html").write_text(page(title, lead, intro_html, out + see, toc), encoding="utf8")
report["modern-disease-nomenclature"] = counts

# ---------- 3. Clinical mimics and masqueraders ----------
bl = blocks("mimics")
dropped.append(("owner prompt", bl[0][0])); dropped.append(("chat remark", bl[0][3]))
title, lead = bl[0][1].replace("GP Atlas – ", ""), bl[0][2]
intro = [bl[1][0], bl[2][0], bl[3][0]]; kept.extend(intro)
_, secs = split_sections(bl, 4)
out, toc, counts = "", [], {}
for n, t, cells in secs:
    toc.append((n, f"{n}. {t}")); out += h(n, t)
    cells = clean(cells)
    # picture-only labels sit between the heading and the table header in three sections
    hi = next(k for k, b in enumerate(cells) if b[0] in ("Conditions that mimic each other", "Syndromes that mimic each other", "Masquerader"))
    for b in cells[:hi]:
        if b[0] in PICTURE_LABELS: dropped.append(("label of a picture that was not supplied", b[0]))
        else: out += f"<p>{esc(b[0])}</p>"; kept.append(b[0])
    cells = cells[hi:]
    if n == "20":
        i = next(k for k, b in enumerate(cells) if b[0].startswith("Proposed diagnostic comparison template"))
        ex = cells[i:]; cells = cells[:i]
        x, c = std_section(cells, 3)
        # proposal heading + chat sentence (dropped); then the worked example; then the closing chat wish-list (dropped)
        dropped.extend(("chat remark", l) for bb in ex[:2] for l in bb)  # heading and its chat sentence (split by clean())
        ex = ex[1:]
        j = next(k for k, b in enumerate(ex) if b[0].startswith("I would recommend developing this"))
        dropped.extend(("chat remark", l) for b in ex[j:] for l in b)
        flat = [l for b in ex[1:j] for l in b if l not in CAPTIONS]
        dropped.extend(("picture caption", l) for b in ex[1:j] for l in b if l in CAPTIONS)
        ex_title, ex_sub = flat[0], flat[1]
        g, s, q = flat.index("Gout"), flat.index("Septic arthritis"), flat.index("Discriminating questions")
        gout, septic, qs = flat[g + 1:s], flat[s + 1:q], flat[q + 1:q + 4]
        rest = flat[q + 4:]
        kept.extend([ex_title, ex_sub] + gout + septic + qs + rest)
        li = lambda xs: "<ul>" + "".join(f"<li>{esc(v)}</li>" for v in xs) + "</ul>"
        x += (f'<h2 id="example">{esc(ex_sub)}: {esc(ex_title)}</h2><div class="table-scroll"><table class="oa-t"><thead><tr><th>Gout</th><th>Septic arthritis</th></tr></thead>'
              f'<tbody><tr><td style="font-weight:400;color:inherit">{li(gout)}</td><td>{li(septic)}</td></tr></tbody></table></div><h3>Discriminating questions</h3>{li(qs)}'
              + "".join(f'<div class="{"oa-warn" if r.startswith("Not-to-miss") or r.startswith("Fever") else "oa-note"}"><p>{emph(r)}</p></div>' for r in rest))
    else:
        x, c = std_section(cells, 2)
    counts[f"{n}. {t}"] = c; out += x
toc.append(("example".replace("example", "x"), "Worked example: gout vs septic arthritis"))
intro_html = f"<p>{esc(intro[0])}</p>" + f'<div class="oa-warn"><p>{emph(intro[1])}</p></div>' + f'<div class="oa-note"><p>{esc(intro[2])}</p></div>'
see = '<div class="oa-note"><p><strong>See also:</strong> <a href="/guide/shuttlecock-approach">The Shuttlecock Approach – Masquerades</a> · <a href="/guide/not-to-be-missed-clues">Not-to-Be-Missed Clinical Clues</a> · <a href="/guide/clinical-dyads-triads">Clinical dyads, triads, tetrads, pentads and hexads</a></p></div>'
pg = page(title, lead, intro_html, out + see, toc).replace('href="#sx"', 'href="#example"')
(OUT / "clinical-mimics-masqueraders.html").write_text(pg, encoding="utf8")
report["clinical-mimics-masqueraders"] = counts

# ---------- appended cross-links in existing guides (idempotent; nothing else in those files changes) ----------
LINKS = {
    "shuttlecock-approach": ("clinical-mimics-masqueraders", "Clinical Mimics and Masqueraders – conditions that mimic each other"),
    "not-to-be-missed-clues": ("clinical-mimics-masqueraders", "Clinical Mimics and Masqueraders – conditions that mimic each other"),
    "clinical-dyads-triads": ("clinical-mimics-masqueraders", "Clinical Mimics and Masqueraders – conditions that mimic each other"),
    "nutrition-rehabilitation-handbook": ("drug-induced-nutritional-deficiencies", "Drug-Induced Nutritional Deficiencies"),
    "therapeutic-diets-volume-2": ("drug-induced-nutritional-deficiencies", "Drug-Induced Nutritional Deficiencies"),
    "drug-interactions-food-timing": ("drug-induced-nutritional-deficiencies", "Drug-Induced Nutritional Deficiencies"),
    "medical-pronunciation": ("modern-disease-nomenclature", "Modern Disease Nomenclature – new and former names"),
}
for slug, (to, label) in LINKS.items():
    f = OUT / f"{slug}.html"; t = f.read_text(encoding="utf8")
    if f'data-see-also-dec28="{to}"' in t: continue
    f.write_text(t.rstrip("\n") + f'\n<p data-see-also-dec28="{to}"><strong>See also:</strong> <a href="/guide/{to}">{esc(label)}</a></p>\n', encoding="utf8")

# ---------- completeness: every source line is either shown or on the dropped list ----------
allout = html.unescape(re.sub(r"<[^>]+>", "", "".join((OUT / f"{s}.html").read_text(encoding="utf8") for s in report)))
allout = re.sub(r"\s+", " ", allout)
drop_set = {d[1] for d in dropped}
missing = []
for name in ("deficiencies", "nomenclature", "mimics"):
    for b in blocks(name):
        if is_chip(b):
            if b[0] not in VAGUE_CHIPS and b[0] not in allout: missing.append(b[0])
            continue
        for l in b:
            if l in drop_set: continue
            core = SEC.match(l).group(2) if SEC.match(l) else l
            if re.sub(r"\s+", " ", core.replace("GP Atlas – ", "")) not in allout: missing.append(l)
if missing:
    print("MISSING:", *missing, sep="\n  "); sys.exit(1)
Path("docs/audits/owner-articles-20261228.json").write_text(json.dumps({"rows": report, "dropped": dropped, "sources_cited": chips_seen}, ensure_ascii=False, indent=1), encoding="utf8")
for k, v in report.items(): print(k, len(v), "sections", sum(v.values()), "rows")
print("dropped", len(dropped))
