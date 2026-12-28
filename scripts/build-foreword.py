#!/usr/bin/env python3
"""Rebuild only the foreword from its untouched owner source, with audited cleanup."""
import hashlib
import html
import json
import re
import runpy
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'drafts/chapter-sources/gp-atlas-foreword.json'
OUTPUT = ROOT / 'public/chat-guides/gp-atlas-foreword.html'
AUDIT = ROOT / 'docs/audits/foreword-cleanup-20261228.json'
INTRO = [
    'General practice begins with people, not confirmed diagnoses. Patients bring symptoms, concerns and problems that require careful listening, focused assessment and sound clinical judgement. The challenge is to recognise common conditions while remaining alert to serious illness, less familiar diagnoses and clinical masquerades.',
    'GP Atlas brings together clinical presentations, reference guides and examination practice to support that process. Its purpose is to help readers connect history and examination findings with appropriate investigations, differential diagnosis, management, referral and safety-netting.',
    'This is an educational reference, not a substitute for individual patient assessment or current local guidance. Australia is the default clinical context; international guidance must be interpreted within its stated jurisdiction.',
]
# Exact imported search titles, not broad filtering of clinical or owner prose.
DEBRIS = {
    'High-Yield Medical E-Books | All Medical Books | MedicoNotes',
    'Cirugías Ambulatorias | Dermatología Quirúrgica',
    'Chuyến khám bệnh từ thiện cuối năm, cảnh báo bệnh cao huyết áp trong cộng đồng',
    'Clinical Guide to Chest Pain: Causes, Diagnosis & Treatment',
    'Knox Gardens Medical Centre | GP Clinic Wantirna South',
    'Facharztarten in Deutschland: Alle Fachgebiete im Überblick | MedZent',
    'Never Forget Clinical Exams (A5 booklet)',
    '– Dr Matt Barrett | 🔥Study Medicine Smarter',
    'How machine learning will transform the way we look at medical images',
    'Blood films in the contemporary lab | Biomedical Scientist',
    'MetaGuideline vs OpenEvidence vs iatroX: Three Very Different Answers to the "Quick Clinical Answer" Problem',
    'Suturing Course for MBBS Doctors: The Minor Procedures Playbook',
    'Rural medical schools and regional placements helping address doctor shortages in country Australia - ABC News',
    'How to Prepare for FSP Exam in 3 Months',
    'How to Revise Cardiology for MRCP Part 1 | Crack Medicine',
}
META = {
    'This is an important addition because it establishes GP Atlas as a resource for the full breadth of primary care, including practical procedural medicine and the realities of working in rural, remote and resource-limited settings.',
    'I would incorporate the following into the foreword, and expand the promotional blurbs accordingly.',
    'Additional section for the foreword',
    'Additional promotional blurbs',
    'Revised central identity of GP Atlas',
    'Suggested final tagline for the GP Atlas website:',
}
PREFIX_LABELS = {
    'A comprehensive compendium of medical specialities and primary care procedures',
    'General practice across urban, rural and remote environments',
    'An Extensive Compendium of Medical Specialities',
    'Illustrated Primary Care Procedures Atlas',
    'Urban, Rural and Remote Medicine',
    'GP ATLAS', 'THE COMPLETE GENERAL PRACTICE & FAMILY MEDICINE COMPANION',
    'FOREWORD', 'A comprehensive clinical companion for the modern doctor',
    'One platform. The breadth of medicine. The practical realities of general practice.',
    'From the first symptom to the final diagnosis. From clinical knowledge to practical skills. From everyday consultations to complex medical challenges.',
}

def build():
    raw = json.loads(SOURCE.read_text())['text']
    prefix, marker, main = raw.partition('1. Comprehensive coverage of everyday clinical presentations')
    if not marker:
        raise ValueError('Original first heading missing')
    removed = []
    def clean(text, opening=False):
        kept = []
        for line in text.splitlines():
            value = line.strip()
            reason = ('unrelated imported search title' if value in DEBRIS else
                      'assistant commentary or editorial instruction' if value in META else
                      'duplicated opening label or promotional slogan' if opening and value in PREFIX_LABELS else None)
            if reason:
                removed.append({'text': value, 'reason': reason})
            else:
                kept.append(line)
        return '\n'.join(kept)
    cleaned_prefix = clean(prefix, True)
    cleaned_main = clean(marker + main)
    # Preserve every substantive introductory paragraph, moved to existing relevant sections.
    relocated = []
    for paragraph in re.split(r'\n\s*\n', cleaned_prefix.strip()):
        text = ' '.join(paragraph.split())
        if not text:
            continue
        offset = prefix.find(paragraph.strip())
        if offset < 0:  # labels removed within a paragraph: anchor using its retained first line
            offset = prefix.find(paragraph.strip().splitlines()[0].strip())
        if offset < prefix.index('It also recognises'):
            section = 2
        elif offset < prefix.index('General practice across urban'):
            section = 7
        elif offset < prefix.index('Additional promotional blurbs'):
            section = 8
        elif text.startswith('Comprehensive coverage of the medical'):
            section = 2
        elif text.startswith('A practical, visually illustrated'):
            section = 7
        elif text.startswith('Clinical guidance for different practice'):
            section = 8
        else:
            section = 10
        relocated.append({'text': text, 'section': section})
    renderer = runpy.run_path(str(ROOT / 'scripts/build-educational-supplements.py'))['render']
    rendered, headings = renderer(cleaned_main)
    soup = BeautifulSoup(rendered, 'html.parser')
    assert len(headings) == 10
    article = soup.select_one('article')
    title = soup.new_tag('h1'); title.string = 'GP Atlas — Foreword'
    article.insert(0, title)
    note = soup.new_tag('p', attrs={'class': 'note'})
    note.string = 'Examination preparation: RACGP · ACRRM · AMC · GMC · Medical Council of Canada (Canadian Medical Council) · RCGP · RNZCGP · CCFP. Educational practice resources; no college endorsement is implied.'
    title.insert_after(note)
    body = soup.select_one('[data-source-body]')
    for text in reversed(INTRO):
        p = soup.new_tag('p'); p.string = text; body.insert(0, p)
    for section in range(2, 11):
        items = [item for item in relocated if item['section'] == section]
        if not items:
            continue
        # Insert before the next numbered section, keeping source paragraphs in their order.
        anchor = soup.find(id=f'section-{section + 1}') if section < 10 else None
        for item in items:
            p = soup.new_tag('p', attrs={'data-relocated-foreword': str(section)})
            p.string = item['text']
            if anchor:
                anchor.insert_before(p)
            else:
                body.append(p)
    # Render preservation check: all retained source words plus the approved new opening.
    actual = body.get_text(' ', strip=True)
    from collections import Counter
    expected = Counter((' '.join(INTRO) + ' ' + cleaned_prefix + ' ' + cleaned_main).split())
    assert Counter(actual.split()) == expected, 'Retained source wording lost'
    OUTPUT.write_text('<!--owner-full-chapter-->\n' + str(soup) + '\n')
    report = {'source': str(SOURCE.relative_to(ROOT)), 'sourceSha256': hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
              'output': str(OUTPUT.relative_to(ROOT)), 'date': '2026-12-28', 'numberedSections': headings,
              'approvedNewIntroduction': INTRO, 'removedFragments': removed, 'relocatedParagraphs': relocated,
              'retainedSourceWordCheck': 'passed', 'published': False}
    AUDIT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(f'Foreword: 10 sections preserved; {len(removed)} debris fragments removed; {len(relocated)} substantive paragraphs relocated.')

if __name__ == '__main__':
    build()
