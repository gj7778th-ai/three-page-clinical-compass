#!/usr/bin/env python3
"""Build the rural reading chapter with complete first-occurrence owner chat cases.
Keep summaries and reading frames; never shorten original case text."""
import json, glob, html, collections
import re
from pathlib import Path
import markdown
import sys
sys.path.insert(0, str(Path(__file__).parent))
from plain_notation import plain
raw_cases = {}
for source in sorted(Path('drafts/chat-extracts/cbd/raw').glob('message-*.md'), key=lambda p: int(p.name.split('-')[1])):
    text = source.read_text()
    body = text.split('\nContent:\n', 1)[-1]
    marks = list(re.finditer(r'^(# Curriculum Area[^\n]*|### Case (\d{3}):\s*(.+))$', body, re.M))
    for j, mark in enumerate(marks):
        if mark.group(2) is None:
            continue
        number = int(mark.group(2))
        end = marks[j + 1].start() if j + 1 < len(marks) else len(body)
        full = body[mark.start():end].strip()
        full = re.split(r'\n---\s*\n\s*(?:###? (?:Progress|Complete)|## )', full)[0].strip()
        raw_cases.setdefault(number, full)
missing = sorted(set(range(1, 171)) - set(raw_cases))
if missing:
    raise ValueError(f'Missing full source cases: {missing}; refusing abridged output')
cases = collections.OrderedDict()
for f in sorted(glob.glob("exam-bank/exam-studio/cbd/CBD-*.json")):
    d = json.loads(Path(f).read_text())
    if d["num"] in raw_cases:  # later practice-only CBD cases have no recovered chapter text and stay in Exam Studio
        cases.setdefault(d["area"], []).append(d)

FRAME = {
 "Aboriginal and Torres Strait Islander Health": ("Work with the Aboriginal Health Practitioner or Worker from the first minute; ask who the patient wants present; use Item 715 health checks and CTG scripts.", "ARF/RHD, chronic kidney disease, diabetes complications, otitis media with perforation, trachoma, skin sores and scabies, crusted scabies, HTLV-1.", "Point-of-care HbA1c, ACR and INR; ECG; urine dipstick; telehealth specialist review; echocardiography by visiting service.", "Suspected ARF with carditis, sepsis, diabetic foot infection with spreading cellulitis, eclampsia."),
 "Addictive Behaviours": ("Non-judgemental, harm-reduction framing; check real-time prescription monitoring; assess withdrawal risk and supply.", "Alcohol withdrawal and Wernicke's, opioid dependence, methamphetamine psychosis, volatile substance use, gambling, cannabis hyperemesis.", "LFT, GGT, FBC, thiamine status, urine drug screen, ECG (QTc before methadone).", "Delirium tremens, seizures, opioid overdose, acute psychosis with violence."),
 "Adult Internal Medicine": ("Generalist approach to multimorbidity; reconcile medicines; use point-of-care tests while waiting for couriered bloods.", "Heart failure, AF, COPD exacerbation, CKD, anaemia, thyroid disease, melioidosis, Q fever, leptospirosis.", "i-STAT/POC troponin, BNP where held, ECG, chest X-ray if available, POCUS.", "ACS, sepsis, acute kidney injury with hyperkalaemia, massive PE."),
 "Aged Care": ("Include family and carers; assess capacity, goals of care and advance care directive; medication review.", "Falls, delirium, dementia with BPSD, polypharmacy harm, pressure injury, elder abuse.", "Delirium screen (4AT), urine only if symptoms, bloods, ECG, cognitive screen when well.", "Hip fracture, subdural haematoma, sepsis, acute urinary retention."),
 "Dermatology": ("Photograph lesions for store-and-forward teledermatology; dermoscopy; consider occupational sun exposure.", "Melanoma, SCC, BCC, crusted scabies, tinea, impetigo, cellulitis, envenomation wounds.", "Dermoscopy images, punch or excision biopsy, swabs, skin scrapings.", "Necrotising fasciitis, SJS/TEN, rapidly spreading cellulitis."),
 "Emergency Care": ("Primary survey (C)ABCDE, call retrieval early, run the team with closed-loop communication.", "Anaphylaxis, asthma, sepsis, snakebite, STEMI, stroke, DKA, overdose.", "POCUS, ECG, POC bloods, blood glucose, venous gas.", "Any physiologically unstable patient; STEMI for thrombolysis; stroke within window."),
 "Mental Health": ("Safety first for patient, staff and family; MSE; risk assessment; know the state Mental Health Act and transport rules.", "Suicidality, psychosis, perinatal mental illness, trauma and grief, intoxication versus illness.", "Organic screen: glucose, bloods, drug screen; telepsychiatry.", "Imminent risk to self or others; involuntary assessment needing escort or aeromedical transfer."),
 "Musculoskeletal": ("Mechanism, neurovascular status and function; occupational and farm injuries; splinting with what is available.", "Fractures and dislocations, septic arthritis, gout, back pain with red flags, tendon injuries.", "X-ray if on site, POCUS for effusion, joint aspiration, CRP/ESR, urate.", "Compartment syndrome, open fracture, cauda equina, septic joint."),
 "Obstetrics and Gynaecology": ("Know local birthing capability; plan birth location early; Rh status; continuity with midwives.", "Antepartum and postpartum haemorrhage, pre-eclampsia, ectopic pregnancy, preterm labour, miscarriage.", "Urine and serum hCG, POCUS, blood group and antibodies, CTG where available.", "PPH, eclampsia, ruptured ectopic, cord prolapse, preterm labour beyond local capacity."),
 "Occupational Health": ("Ask about work, chemicals, machinery and fatigue; certificates of capacity; return-to-work planning.", "Farm machinery injury, organophosphate poisoning, heat illness, noise-induced hearing loss, mine injuries, Q fever.", "Cholinesterase levels, audiometry, spirometry, X-ray.", "Crush injury, chemical burns, severe heat stroke."),
 "Ophthalmology": ("Visual acuity first; fluorescein; tele-ophthalmology photos; know driving rules.", "Penetrating injury, chemical burn, acute angle-closure glaucoma, retinal detachment, trachoma, diabetic retinopathy.", "Slit lamp or magnifier, fluorescein, tonometry where held, fundal photography.", "Chemical injury (irrigate first), globe rupture, central retinal artery occlusion, giant cell arteritis."),
 "Oral Health": ("Limited dental access: manage pain and infection, refer to visiting or tele-dental service.", "Dental abscess, Ludwig's angina, dental trauma and avulsion, oral cancer, early childhood caries.", "Clinical exam, OPG if available.", "Airway-threatening facial swelling, Ludwig's angina."),
 "Palliative Care": ("Goals of care, family meeting, anticipatory medicines and a plan for after-hours deaths at home or on Country.", "Pain, breathlessness, terminal delirium, malignant spinal cord compression, hypercalcaemia.", "Calcium, renal function only when it changes management.", "Spinal cord compression, superior vena cava obstruction, uncontrolled symptoms beyond local care."),
 "Paediatrics & Child Health": ("Parent's concern counts; weight-based dosing; child protection awareness; immunisation status.", "Bronchiolitis, croup, gastroenteritis with dehydration, sepsis, otitis media, failure to thrive, ARF.", "Weight, glucose, POC tests, urine by clean catch.", "Sick infant, meningococcal disease, severe dehydration, non-accidental injury."),
 "Population Health & Aboriginal and Torres Strait Islander Health": ("Think community as well as patient: notifiable diseases, outbreak control, screening coverage.", "STI outbreaks (syphilis), rheumatic heart disease registers, vaccine-preventable disease, food and water safety.", "Notification to public health unit, contact tracing, register reviews.", "Outbreak with severe cases, congenital syphilis risk in pregnancy."),
 "Surgery & Anaesthesia": ("Know your credentialed scope and the anaesthetic support available; consent; post-op follow-up far from the surgeon.", "Acute abdomen, appendicitis, bowel obstruction, abscess, procedural sedation complications.", "Lipase, bloods, POCUS, X-ray, CT only after transfer.", "Peritonitis, ruptured AAA, airway compromise."),
 "Emergency Medicine, Rural Trauma & Aeromedical Retrieval": ("Pre-hospital and clinic trauma care: control haemorrhage, protect airway and spine, package for flight.", "Major trauma, burns, crush injury, spinal injury, flight physiology problems (pneumothorax, gas expansion, cold).", "eFAST, X-ray, blood gas, haemoglobin.", "Any time-critical trauma; burns >10% child or >20% adult; tension pneumothorax before flight."),
}
esc = html.escape
out = ["<h1>Rural &amp; Remote Medicine – Reading Chapter (17 curriculum areas, 170 cases)</h1>",
 "<p>Full original chat text for all 170 cases is retained below each area's existing summaries. These recovered drafts are not verified treatment protocols: check doses, contraindications and retrieval decisions against current Australian guidance before clinical use. Sources for the reading frames: ACRRM Rural Generalist Curriculum, RFDS and state retrieval guidance, Primary Clinical Care Manual (own words).</p>",
 "<style>.rr-box{border-left:5px solid #2f6b3a;background:#f3f8f2;padding:6px 10px;margin:8px 0;border-radius:6px}.rr-red{border-left-color:#a33a24;background:#fbf1ee}.rr-t{border-collapse:collapse;font-size:14px;margin:6px 0;width:100%}.rr-t td,.rr-t th{border:1px solid #b9c9b5;padding:4px 8px;vertical-align:top}.rr-t th{background:#e6efe3;text-align:left}</style>",
 "<h2>Contents</h2><ol>" + "".join(f'<li><a href="#a{i}">{esc(a)}</a> ({len(v)} cases)</li>' for i, (a, v) in enumerate(cases.items(), 1)) + "</ol>",
 "<h2>How to approach any rural case</h2><ul><li><b>Define the problem and the risk</b> in one sentence, including distance and MMM classification.</li><li><b>Stabilise with what you have</b>: staff, equipment, medicines, blood products, POC tests.</li><li><b>Call early</b>: retrieval coordination, specialist telehealth, Poisons Information Centre 13 11 26.</li><li><b>Culturally safe care</b>: Aboriginal Health Practitioner, interpreter, family and community roles.</li><li><b>Plan the disposition</b>: stay locally with support, transfer by road, or aeromedical retrieval.</li><li><b>Look after the team</b>: fatigue, debrief, documentation and handover (ISBAR).</li></ul>",
 '<div class="rr-box rr-red"><b>Retrieval triggers:</b> airway at risk, shock, GCS falling, time-critical procedures (PCI, neurosurgery, obstetric theatre), needs beyond local skills or staffing, or weather and daylight closing the window. Ask early; cancelling is easy, waiting is not.</div>']
for i, (area, lst) in enumerate(cases.items(), 1):
    f = FRAME.get(area, ("", "", "", ""))
    out.append(f'<h2 id="a{i}">{i}. {esc(area)}</h2>')
    out.append(f'<table class="rr-t"><tr><th>How to structure the consultation</th><td>{esc(f[0])}</td></tr><tr><th>Key differentials and conditions</th><td>{esc(f[1])}</td></tr><tr><th>Investigations available rurally</th><td>{esc(f[2])}</td></tr><tr><th>Escalate or retrieve when</th><td>{esc(f[3])}</td></tr></table>')
    out.append("<h3>Cases in this area</h3><ul>")
    for d in lst:
        out.append(f'<li><b>CBD {d["num"]}: {esc(d["title"])}.</b> {esc(d["summary"])}</li>')
    out.append('</ul><h3>Full original case text</h3><ol>' + ''.join(f'<li><a href="#cbd-{d["num"]:03d}">CBD {d["num"]:03d}: {esc(d["title"])}</a></li>' for d in lst) + '</ol>')
    for d in lst:
        rendered = plain(markdown.markdown(raw_cases[d['num']], extensions=['tables', 'sane_lists']))  # leftover typesetting code -> plain symbols
        out.append(f'<article class="rr-case" id="cbd-{d["num"]:03d}">{rendered}</article>')
    out.append('<p><a href="/exam-studio/cbd">Practise these cases in Exam Studio →</a> · <a href="/guide/emergency-rural-retrieval">Rural emergencies and retrieval →</a></p>')
Path("public/chat-guides/rural-remote-medicine.html").write_text("\n".join(out) + "\n")
print("areas", len(cases), "cases", sum(map(len, cases.values())))
