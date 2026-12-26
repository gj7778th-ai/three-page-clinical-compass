#!/usr/bin/env python3
"""Deterministic: append the owner-requested worked example (fictional case) to every download in public/downloads.
Blank templates stay byte-identical above the marker; examples come only from drafts/template-examples/*.md.
Run after scripts/build-owner-resources.py (which calls this). Idempotent."""
import hashlib, json, re, sys
from pathlib import Path
OUT = Path('public/downloads'); SRC = Path('drafts/template-examples')
MARK = '\n\n---\n\n## Worked example — '
NOTE = '*Fictional example for teaching – not a real patient, practice, insurer or claim number. Check every detail against your own patient before using this wording.*'
ex = {}
for f in sorted(SRC.glob('examples-*.md')):
    for m in re.finditer(r'^<<<(.+?) \| (.+?)>>>\n(.*?)(?=^<<<|\Z)', f.read_text(), re.S | re.M):
        ex[m.group(1)] = (m.group(2), m.group(3).strip())
LETTERS = [f'correspondence-template-{i:02d}.txt' for i in range(1, 25)]
MAP = {**{k: [k] for k in LETTERS},
  'professional-correspondence-complete.md': LETTERS, 'professional-correspondence-01_Guide_and_Templates.md': LETTERS,
  'workcover-reports-complete.md': ['workcover'], 'workcover-reports-02_WorkCover_Report_Template.md': ['workcover'], 'workcover-reports-report-template.docx': ['workcover'],
  'centrelink-assessments-complete.md': ['centrelink'], 'centrelink-assessments-GP_Assessment_Templates.md': ['centrelink'],
  'insurance-medical-assessments-complete.md': ['insurance-checklist', 'insurance-report'], 'insurance-medical-assessments-Assessment_Checklist.md': ['insurance-checklist'], 'insurance-medical-assessments-Insurance_Report_Template.md': ['insurance-report'],
  'medical-fitness-assessments-complete.md': ['fitness'], 'workcover-disputed-capacity-complete.md': ['fce'], 'death-certification-complete.md': ['death']}
GAP = re.compile(r'\[(?!x\])[^\]\n]*\]|_{3,}')
for k, (case, body) in ex.items():
    bad = GAP.findall(re.sub(r'^- \[ \] ', '', body, flags=re.M))  # unticked options in a tick-list are not gaps
    if bad: sys.exit(f'{k}: unfilled gap {bad[:3]}')
listing = json.loads((OUT / 'templates.json').read_text())
missing = [d['file'] for d in listing if d['file'] not in MAP]
if missing: sys.exit(f'No example mapped for {missing}')
shaf = SRC / 'blank-sha256.json'; sha = json.loads(shaf.read_text()) if shaf.exists() else {}
def section(keys):
    if len(keys) == 1:
        c, b = ex[keys[0]]; return f'{c}\n\n{NOTE}\n\n{b}\n'
    return f'{len(keys)} fictional cases, one for each template\n\n{NOTE}\n\n' + '\n\n'.join(f'### Example: {ex[k][0]}\n\n{ex[k][1]}' for k in keys) + '\n'
for d in listing:
    p = OUT / d['file']; keys = MAP[d['file']]
    d['example'] = ex[keys[0]][0] if len(keys) == 1 else f'{len(keys)} fictional cases, one for each template'
    if p.suffix == '.docx':
        import docx
        doc = docx.Document(p); ps = doc.paragraphs
        cut = next((i for i, q in enumerate(ps) if q.text.startswith('Worked example — ')), None)
        if cut is not None:
            for q in ps[cut:]: q._element.getparent().remove(q._element)
        doc.add_heading('Worked example — ' + ex[keys[0]][0], level=1); doc.add_paragraph(NOTE.strip('*'))
        for line in ex[keys[0]][1].splitlines():
            line = line.rstrip()
            if not line: continue
            h = re.match(r'(#+) (.*)', line)
            if h: doc.add_heading(h.group(2), level=min(len(h.group(1)), 3))
            else: doc.add_paragraph(line.replace('**', '').replace('- [x]', '☑').replace('- [ ]', '☐'))
        doc.save(p); continue
    blank = p.read_text().split(MARK)[0]
    h = hashlib.sha256(blank.encode()).hexdigest()
    if sha.setdefault(d['file'], h) != h: sys.exit(f"{d['file']}: blank template changed; update {shaf} deliberately if the owner supplied a new version")
    p.write_text(blank + MARK + section(keys))
shaf.write_text(json.dumps(sha, indent=1, sort_keys=True) + '\n')
(OUT / 'templates.json').write_text(json.dumps(listing, indent=2))
print('Worked examples added to', len(listing), 'downloads from', len(ex), 'cases')
