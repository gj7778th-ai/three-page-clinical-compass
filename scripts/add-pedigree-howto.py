#!/usr/bin/env python3
"""Adds a 'How to draw a pedigree' section (steps, labelled symbol key, four-stage worked build, common mistakes)
to the main genetic counselling article (owner, 24 Dec 2026). Deterministic, zero AI, idempotent: the block sits
between marker comments after the family-tree paragraph and is replaced on rerun; no other byte changes.
Symbols follow the standard pedigree conventions used in clinical genetics; no source was opened for this page,
so none is cited. Dry-run by default; --write to save."""
import sys, pathlib
F = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'chat-guides' / 'genetic-counselling.html'
START, END = '<!-- pedigree-howto:start -->', '<!-- pedigree-howto:end -->'
ANCHOR = '<h3>Drawing and using the family tree</h3>'
INK, RED, MUTED = '#1f2937', '#b91c1c', '#4b5563'
T = f'font-family="system-ui,sans-serif" font-size="13" fill="{INK}"'
def sq(x, y, fill='#fff'): return f'<rect x="{x-14}" y="{y-14}" width="28" height="28" fill="{fill}" stroke="{INK}" stroke-width="2"/>'
def ci(x, y, fill='#fff'): return f'<circle cx="{x}" cy="{y}" r="14" fill="{fill}" stroke="{INK}" stroke-width="2"/>'
def ln(x1, y1, x2, y2): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{INK}" stroke-width="2"/>'
def tx(x, y, s, anchor='middle', extra=''): return f'<text x="{x}" y="{y}" text-anchor="{anchor}" {T} {extra}>{s}</text>'

def key():
    items = []  # (draw, label)
    cells = [
        (lambda x, y: sq(x, y), 'Male'), (lambda x, y: ci(x, y), 'Female'),
        (lambda x, y: f'<polygon points="{x},{y-16} {x+16},{y} {x},{y+16} {x-16},{y}" fill="#fff" stroke="{INK}" stroke-width="2"/>', 'Sex not specified'),
        (lambda x, y: sq(x, y, RED), 'Affected'), (lambda x, y: ci(x, y) + f'<circle cx="{x}" cy="{y}" r="4" fill="{INK}"/>', 'Carrier'),
        (lambda x, y: sq(x, y) + ln(x-20, y+20, x+20, y-20), 'Deceased'),
        (lambda x, y: ci(x, y) + f'<path d="M{x-34} {y+30} L{x-16} {y+14}" stroke="{INK}" stroke-width="2" fill="none"/><path d="M{x-16} {y+14} l-8 1 l6 6 z" fill="{INK}"/>', 'Person seeking advice (arrow)'),
        (lambda x, y: sq(x-22, y) + ci(x+22, y) + ln(x-8, y, x+8, y), 'Partners'),
        (lambda x, y: sq(x-22, y) + ci(x+22, y) + ln(x-8, y-3, x+8, y-3) + ln(x-8, y+3, x+8, y+3), 'Related partners (double line)'),
        (lambda x, y: f'<polygon points="{x},{y-14} {x+14},{y+12} {x-14},{y+12}" fill="#fff" stroke="{INK}" stroke-width="2"/>', 'Pregnancy loss'),
    ]
    out = []
    for i, (draw, label) in enumerate(cells):
        x, y = 80 + (i % 5) * 150, 40 + (i // 5) * 100
        out.append(draw(x, y)); out.append(tx(x, y + 44, label))
    return f'<svg viewBox="0 0 760 200" role="img" aria-label="Key to standard pedigree symbols" style="width:100%;max-width:760px;height:auto">{"".join(out)}</svg>'

def stage(n, title, body, w=180):
    return f'<figure style="margin:0;flex:1 1 170px;min-width:160px;max-width:230px"><svg viewBox="0 0 {w} 190" role="img" aria-label="Stage {n}: {title}" style="width:100%;height:auto;border:1px solid #d1d5db;border-radius:6px;background:#fff">{body}</svg><figcaption style="font-size:.85em;color:{MUTED}"><b>Stage {n}.</b> {title}</figcaption></figure>'
def build():
    arrow = lambda x, y: f'<path d="M{x-30} {y+28} L{x-16} {y+15}" stroke="{INK}" stroke-width="2"/><path d="M{x-16} {y+15} l-8 1 l6 6 z" fill="{INK}"/>'
    gen = lambda *ys: ''.join(tx(10, y + 5, r, 'start', 'font-weight="700"') for r, y in ys)
    sibs = ln(60, 105, 130, 105) + ln(60, 105, 60, 116) + ln(130, 105, 130, 116) + sq(60, 130) + ci(130, 130)
    parents = sq(70, 70) + ci(120, 70) + ln(84, 70, 106, 70) + ln(95, 70, 95, 105)
    s1 = gen(('II', 130)) + ci(130, 130) + arrow(130, 130)
    s2 = gen(('I', 70), ('II', 130)) + parents + sibs + arrow(130, 130)
    grands = sq(50, 22) + ci(90, 22) + ln(64, 22, 76, 22) + ln(70, 22, 70, 56) + sq(110, 22) + ci(150, 22) + ln(124, 22, 136, 22) + ln(130, 22, 130, 40) + ln(130, 40, 120, 40) + ln(120, 40, 120, 56)
    s3 = gen(('I', 22), ('II', 70), ('III', 130)) + grands + parents + sibs + arrow(130, 130)
    s4 = gen(('I', 22), ('II', 70), ('III', 130)) + sq(50, 22) + ci(90, 22, RED) + ln(64, 22, 76, 22) + ln(70, 22, 70, 56) + sq(110, 22) + ci(150, 22) + ln(104, 30, 124, 10) + ln(124, 22, 136, 22) + ln(130, 22, 130, 40) + ln(130, 40, 120, 40) + ln(120, 40, 120, 56) + sq(70, 70, RED) + ci(120, 70) + ln(84, 70, 106, 70) + ln(95, 70, 95, 105) + ln(60, 105, 130, 105) + ln(60, 105, 60, 116) + ln(130, 105, 130, 116) + sq(60, 130, RED) + ci(130, 130) + arrow(130, 130) + tx(60, 162, '1', 'middle') + tx(130, 162, '2', 'middle') + tx(60, 178, 'dx 34 y', 'middle', 'font-size="11"')
    return '<div style="display:flex;flex-wrap:wrap;gap:10px;margin:.6em 0">' + stage(1, 'Start with the person seeking advice and mark them with an arrow.', s1) + stage(2, 'Add brothers and sisters, oldest on the left, then the parents above.', s2) + stage(3, 'Add both sets of grandparents, then aunts, uncles and cousins.', s3) + stage(4, 'Shade who is affected, mark deaths, number each person and write age at diagnosis beneath.', s4) + '</div>'

BLOCK = f'''{START}<section id="draw-pedigree" class="gen-diagrams">
<h3>How to draw a pedigree – step by step</h3>
<p><b>What you need:</b> a blank page turned sideways (or the practice software's family-tree tool), ten minutes, and the patient's agreement to record family information.</p>
<h4>Symbols</h4>
{key()}
<h4>Method</h4>
<ol>
<li><b>Start in the middle of the page</b> with the person seeking advice. Draw their symbol and mark it with an arrow.</li>
<li><b>Same generation, same row.</b> Add brothers and sisters on one horizontal line, oldest on the left. Join partners with a horizontal line, the male on the left where that applies.</li>
<li><b>Work upwards.</b> Draw the parents above, joined by a partnership line, with a vertical line down to the row of children. Then add each parent's brothers and sisters, and both sets of grandparents. Keep the father's side on the left and the mother's side on the right.</li>
<li><b>Work downwards and outwards.</b> Add the person's children, then nieces, nephews and cousins where they matter. Aim for at least three generations.</li>
<li><b>Ask about every person, not only the unwell ones:</b> alive or dead, current age or age at death, cause of death, diagnoses and the age each began, pregnancies including losses, and anyone already tested.</li>
<li><b>Ask the questions people forget:</b> “Are you and your partner related by blood?”, “Is anyone adopted or conceived with a donor?”, “Where did each side of the family come from?”, “Has any child died young or been stillborn?”</li>
<li><b>Mark the findings.</b> Shade affected people; if more than one condition runs in the family, use a different shading for each and say which is which in a key. Put a diagonal line through anyone who has died.</li>
<li><b>Number it.</b> Roman numerals down the left for generations (I, II, III); Arabic numbers left to right along each row (II-1, II-2). Notes can then refer to “III-2”.</li>
<li><b>Finish it.</b> Add the key, the date, who gave the information and who drew it. Write “not known” rather than leaving a gap, and “reported, not confirmed” where a diagnosis has not been verified.</li>
<li><b>Read it.</b> Look for the same condition in every generation, affected brothers and sisters with well parents, only males affected through well mothers, early ages of onset, and several related cancers on one side. Then update the tree at later visits.</li>
</ol>
<h4>Worked build in four stages</h4>
{build()}
<h4>Common mistakes</h4>
<ul>
<li>Recording only the affected relatives, so the number of unaffected people – which the risk estimate needs – is lost.</li>
<li>Stopping at two generations, or drawing only one side of the family.</li>
<li>Writing “cancer” or “heart trouble” without the site, the exact diagnosis and the age it began.</li>
<li>No key, no date, and no note of who supplied the history.</li>
<li>Assuming biological relationships; ask gently about adoption, donor conception and half-siblings.</li>
<li>Treating a tree with no affected relatives as proof that a condition is not inherited – small families, new variants and incomplete penetrance all hide a pattern.</li>
</ul>
<p>Fuller detail and worked examples: <a href="/guide/genetics-master-01">Drawing and reading a genetic pedigree</a> and <a href="/guide/genetics-master-03">pedigrees of common inherited diseases</a>.</p>
</section>{END}'''

s = F.read_text(encoding='utf-8')
if START in s: s = s[:s.index(START)] + s[s.index(END) + len(END):].lstrip('\n')
i = s.index(ANCHOR); j = s.index('</p>', i) + 4
out = s[:j] + '\n' + BLOCK + '\n' + s[j:].lstrip('\n')
print(f'{F.name}: block {len(BLOCK)} bytes; other bytes unchanged: {out.replace(BLOCK + chr(10), "") == s or out.replace(BLOCK, "").replace(chr(10)*2, chr(10)) == s}')
if '--write' in sys.argv: F.write_text(out, encoding='utf-8'); print('written')
