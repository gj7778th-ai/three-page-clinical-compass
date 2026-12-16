#!/usr/bin/env python3
"""Exam guide articles (one per exam bank) -> public/chat-guides/exam-guide-<id>.html. Own words; readers told to confirm figures on official pages."""
import html, pathlib
from exam_specs import SPECS
OUT = pathlib.Path(__file__).resolve().parent.parent / "public/chat-guides"
OSCE = "OSCE (Clinical exam)"
E = [
 ("amc","AMC – Australian Medical Council MCQ and Clinical Exam","Doctors with overseas qualifications seeking general registration in Australia; set at the level of a new intern.",
  [("MCQ (theory)","Computer-adaptive test: 150 single-best-answer questions (120 scored, 30 trial), 3.5 hours."),(OSCE,"16 stations (14 scored, 2 pilot or rest); 2 minutes reading and 8 minutes per station. Pass usually needs 9 or more of the 14 scored stations.")],
  ["Approach to the patient and communication","History taking","Physical examination","Investigations and interpretation","Diagnosis, decision-making and formulation","Management, counselling and education","Global score: safe, organised, patient-centred care"],
  ["Adult medicine (cardiac, respiratory, endocrine, renal)","Surgery and trauma","Obstetrics and gynaecology","Paediatrics","Psychiatry","Population health and ethics","Unusual presentations of common illness"],
  ["Focused examinations (cardiovascular, respiratory, abdomen, neuro, joints, thyroid, vertigo)","Chest pain, shortness of breath, abdominal pain","Breaking bad news, angry patient, open disclosure","Antenatal check, bleeding in pregnancy, contraception","Febrile child, developmental concern","Suicide risk, psychosis, alcohol","Using interpreters, Aboriginal and Torres Strait Islander health"],
  [("AMC Clinical Examination","https://www.amc.org.au/assessment/clinical-exam/"),("AMC MCQ Examination","https://www.amc.org.au/assessment/mcq/")]),
 ("fracgp","FRACGP – RACGP Fellowship Exams (AKT, KFP, CCE)","Fellowship of the Royal Australian College of General Practitioners; independent unsupervised general practice.",
  [("AKT (theory)","Applied Knowledge Test: about 150 single-best-answer and extended items, around 3.5 hours."),("KFP (theory)","Key Feature Problems: about 26 cases with short written or pick-list answers, around 3 hours."),(OSCE,"CCE: 9 cases of 15 minutes each, including reading time, with an examiner or role-player.")],
  ["Communication and consultation skills","Clinical information gathering and interpretation","Diagnosis, decision-making and reasoning","Clinical management and therapeutic reasoning","Preventive and population health","Professionalism","General practice systems and regulatory requirements","Managing uncertainty","Identifying and managing the significantly ill patient"],
  ["Chronic disease and multimorbidity","Preventive care and screening","Men's, women's and child health","Skin cancer","Mental health","Prescribing safety, S8 medicines, PBS","Aboriginal and Torres Strait Islander health"],
  ["Chronic disease review and escalation","Explaining results","Fitness to drive","Open disclosure and complaints","Skin lesion assessment","Mental health crisis","Voluntary assisted dying requests"],
  [("RACGP Fellowship exams","https://www.racgp.org.au/education/registrars/fracgp-exams")]),
 ("facrrm","FACRRM – ACRRM Fellowship (MCQ, StAMPS, CBD)","Fellowship of the Australian College of Rural and Remote Medicine; rural generalist practice.",
  [("MCQ (theory)","Written MCQ assessment of about 125 items."),(OSCE,"StAMPS: 8 rural scenarios, about 10 minutes each with 3 viva questions plus reading time, held online."),("CBD","Case-based discussion of the candidate's own cases with an assessor.")],
  ["Clinical reasoning and problem solving","Emergency stabilisation and retrieval planning","Communication with patients, families and teams","Procedural and safety judgement","Rural context, resources and logistics","Professional and ethical practice","Aboriginal and Torres Strait Islander health"],
  ["Rural emergencies, trauma and retrieval","Obstetric emergencies","Envenomation and toxicology","Zoonoses (Q fever, leptospirosis)","Aboriginal health","Chronic disease in remote settings"],
  ["Trauma without CT on site","Postpartum haemorrhage, eclampsia, emergency delivery","Snake or funnel-web bite","Organophosphate poisoning","Paediatric DKA","Retrieval and handover"],
  [("ACRRM assessment","https://www.acrrm.org.au/fellowship/assessment")]),
 ("plab2","PLAB 1 and PLAB 2 – UK GMC","Overseas doctors seeking UK registration; set at Foundation Year 2 level.",
  [("PLAB 1 (theory)","180 single-best-answer questions in 3 hours."),(OSCE,"PLAB 2: 16 scenarios, 8 minutes each with 1.5 minutes reading.")],
  ["Data gathering, technical and assessment skills","Clinical management","Interpersonal skills"],
  ["Acute medicine and surgery","Prescribing safety","Obstetrics and early pregnancy","Mental health","Ethics and Good Medical Practice"],
  ["Telephone and relative conversations","Confidentiality and complaints","Explaining medicines","Ectopic pregnancy","Skin lesions","Acute abdomen"],
  [("GMC PLAB","https://www.gmc-uk.org/registration-and-licensing/join-our-registers/plab")]),
 ("mrcgp","MRCGP – RCGP UK (AKT and SCA)","Membership of the Royal College of General Practitioners; UK independent GP.",
  [("AKT (theory)","200 questions in 3 hours 10 minutes: clinical medicine, evidence and statistics, organisation."),(OSCE,"SCA: 12 simulated consultations, 12 minutes each (video, telephone or face to face).")],
  ["Data gathering and diagnosis","Clinical management and medical complexity","Relating to others"],
  ["Multimorbidity and deprescribing","Evidence and statistics","Results and monitoring","Safeguarding","Practice organisation"],
  ["Undifferentiated illness","Abnormal results","Older patient with falls","Domestic abuse","Advance care planning"],
  [("RCGP MRCGP","https://www.rcgp.org.uk/mrcgp-exams")]),
 ("mrcgp-int","MRCGP International","Family physician qualification accredited by RCGP in South Asia, the Middle East and other regions.",
  [("Written (theory)","Region-specific written paper (MCQ/EMQ or similar)."),(OSCE,"Region-specific clinical examination, usually 12–16 stations.")],
  ["Data gathering","Clinical management","Interpersonal and communication skills","Professionalism"],
  ["Tropical and local infections","Diabetes and cardiovascular risk","Antimicrobial stewardship","Maternal and child health"],
  ["Diabetes during Ramadan","Tuberculosis","Rabies exposure","Family pressure on care decisions"],
  [("RCGP International","https://www.rcgp.org.uk/mrcgp-international")]),
 ("nac","MCCQE Part I and NAC Clinical Exam – Canada","Medical Council of Canada; residency entry for international graduates.",
  [("MCCQE Part I (theory)","One day: 210 MCQs plus 38 clinical decision-making cases."),(OSCE,"NAC Exam: about 10 stations of 11 minutes each.")],
  ["History taking","Physical examination","Investigations","Data interpretation","Diagnosis","Management","Communication","Ethics and legal issues","Organisation"],
  ["Medicine, surgery, obstetrics, paediatrics","Psychiatry and addiction","Population health","Ethics and law"],
  ["Capacity and consent","Social determinants","Cannabis-related illness","Environmental illness"],
  [("Medical Council of Canada","https://mcc.ca/examinations/")]),
 ("ccfp","CCFP – College of Family Physicians of Canada","Certification in family medicine.",
  [("SAMPs (theory)","Short-answer management problems, about 40 cases."),(OSCE,"Simulated office orals (SOOs): 5 consultations, 15 minutes each.")],
  ["Patient-centred clinical method","Exploring illness experience (ideas, feelings, function, expectations)","Finding common ground","Clinical knowledge and management"],
  ["Preventive care","Chronic disease","Mental health","Choosing Wisely"],
  ["Hidden agenda","Depression","Medical assistance in dying","Family conflict"],
  [("CFPC certification","https://www.cfpc.ca/en/education-professional-development/examinations-and-certification")]),
 ("nzrex","NZREX Clinical – New Zealand","Overseas graduates seeking registration in New Zealand.",
  [(OSCE,"16 stations, about 10 minutes each.")],
  ["History","Examination","Investigation and diagnosis","Management","Communication","Professionalism","Cultural competence"],
  ["Common medicine and surgery","Māori and Pacific health","New Zealand infections"],
  ["Rheumatic fever","Bronchiectasis","Leptospirosis","Culturally safe communication"],
  [("Medical Council of New Zealand – NZREX","https://www.mcnz.org.nz/registration/getting-registered/registration-exam-nzrex/")]),
 ("frnzcgp","FRNZCGP – RNZCGP GPEP","Fellowship of the Royal New Zealand College of General Practitioners.",
  [("Written (theory)","Primex written MCQ paper."),(OSCE,"Primex clinical exam, about 12–14 stations.")],
  ["Communication","Clinical expertise","Professionalism","Equity and Hauora Māori","Whānau-centred care"],
  ["Chronic disease","Child health","Older patients","Immunisation"],
  ["Gout with CKD","Family meetings","Cold-chain failure","Frailty and polypharmacy"],
  [("RNZCGP","https://www.rnzcgp.org.nz/")]),
]
def ul(xs): return "<ul>" + "".join(f"<li>{html.escape(x)}</li>" for x in xs) + "</ul>"
for id_, title, who, parts, domains, theory, osce, links in E:
    if id_ == "nac": title = "NAC Clinical OSCE — Canada"
    parts = [(r[0], " · ".join(r[1:])) for r in SPECS[id_][1]]
    b = f"<h1>{html.escape(title)}</h1><p>{html.escape(who)}</p><h2>Format, number of questions and stations</h2><table><tr><th>Part</th><th>Format</th></tr>" + "".join(f"<tr><td>{html.escape(x)}</td><td>{html.escape(y)}</td></tr>" for x,y in parts) + "</table>"
    b += "<h2>Marking criteria and domains</h2>" + ul(domains) + "<p>A critical safety error can fail a station whatever the other scores.</p>"
    b += "<h2>Commonly tested topics – theory</h2>" + ul(theory) + f"<h2>Commonly tested stations – {OSCE}</h2>" + ul(osce)
    b += "<h2>Official information</h2><ul>" + "".join(f'<li><a href="{u}" target="_blank" rel="noopener">{html.escape(t)}</a></li>' for t,u in links) + "</ul><p><em>Numbers and timings change; always confirm on the official page before booking.</em></p>"
    b += '<p><a href="/exam-studio">Practise this exam in Exam Studio (choose it under Banks by exam) →</a></p>'
    (OUT / f"exam-guide-{id_}.html").write_text(b)
print(len(E))
import subprocess, sys; subprocess.run([sys.executable, str(pathlib.Path(__file__).parent / "build-exam-guide-supplements.py")], check=True)
