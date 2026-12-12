"""Official-source exam specifications, kept separate from verbatim owner notes."""
import html
# Rows: component, questions/active stations, timed assessment, reading, rest/pilot/break.
SPECS = {
'amc': ('Australia — AMC', [
 ('MCQ / single-best-answer (SBA)', '150 questions', '3.5 hours', 'Within timed test', 'The older AMC candidate guide describes 120 scored + 30 pilot items; confirm the current scoring arrangement.'),
 ('Clinical / OSCE', '16 assessed stations', '8 minutes per station', '2 minutes per station', '4 additional rest stations. Pilot/non-scored assessment stations are not rest stations.')],
 ['https://www.amc.org.au/pathways/standard-pathway/amc-assessments/mcq-examination/', 'https://www.amc.org.au/pathways/standard-pathway/amc-assessments/clinical-examination/', 'https://www.amc.org.au/wp-content/uploads/2021/09/mcq-exam-users-guide-1.pdf']),
'fracgp': ('Australia — FRACGP', [
 ('AKT / SBA MCQ', '150 questions', '4 hours', 'Within timed paper', 'No fixed break or pilot count verified on the current public page. EMQ practice is supplementary, not a separate current AKT component.'),
 ('KFP / multiple-selection questions', '70 individual questions', '4 hours', 'Within timed paper', 'Do not confuse the current question count with the former 26-case format.'),
 ('CCE / clinical encounters and case discussions', '9 cases: 5 clinical encounters + 4 case discussions', '15 minutes per case', '5 minutes per case', 'Split over two exam days/weekends. A technical buffer is not a guaranteed rest station; consult the allocated session timetable.')],
 ['https://www.racgp.org.au/education/fracgp-exams/fellowship-exams/akt-and-kfp-exams', 'https://www.racgp.org.au/education/fracgp-exams/fellowship-exams/clinical-competency-exam', 'https://www.racgp.org.au/education/registrars/fracgp-exams/clinical-competency-exam/cce-candidate-technical-guidelines/how-does-remote-delivery-work']),
'facrrm': ('Australia — FACRRM', [
 ('MCQ', '125 questions in the fellowship handbook; 123 in the 2026B sitting report', '3 hours', 'Within timed paper', 'Sitting-specific count; a fixed break/pilot count was not verified.'),
 ('StAMPS / structured rural viva', '8 scenarios, with 3 questions per scenario', '10 minutes per scenario; 3-hour overall session reported', '7 minutes reading; 3 minutes marking in examiner delivery instructions', 'No candidate rest-station count verified. Do not count examiner marking as a scheduled candidate rest.'),
 ('CBD / workplace case-based discussion', '12 submitted deidentified cases in the cited report', 'Assessment-specific; not a fixed OSCE circuit', 'Assessor arrangements', 'No universal rest-station schedule applies to this workplace assessment.')],
 ['https://www.acrrm.org.au/docs/default-source/all-files/mcq-public-report-2026b.pdf', 'https://www.acrrm.org.au/docs/default-source/all-files/stamps-core-generalist-training-(cgt)-public-report-2026a.pdf', 'https://www.acrrm.org.au/resources/assessment/assessment-management-system/stamps-instruction-examiner', 'https://www.acrrm.org.au/docs/default-source/all-files/handbook-fellowship-assessment.pdf', 'https://www.acrrm.org.au/docs/default-source/all-files/2024-cbd-public-report_final.pdf']),
'plab2': ('United Kingdom — PLAB 1 and PLAB 2', [
 ('PLAB 1 / SBA MCQ', '180 questions', '3 hours', 'Within timed paper', 'Consult the GMC exam-day arrangements for breaks.'),
 ('PLAB 2 / clinical OSCE (CPSA)', '16 scenarios', '8 minutes per scenario', 'Consult the current GMC exam-day instructions', 'Rest-station count not verified from the current public overview; do not treat a pilot scenario as a rest station.')],
 ['https://www.gmc-uk.org/registration-and-licensing/join-our-registers/plab/a-guide-to-the-plab-test', 'https://www.gmc-uk.org/registration-and-licensing/join-our-registers/plab/plab-2-guide/what-is-the-plab-2-exam', 'https://www.gmc-uk.org/registration-and-licensing/join-our-registers/plab/plab-2-guide/what-can-you-expect-on-the-day']),
'mrcgp': ('United Kingdom — MRCGP', [
 ('AKT / written applied knowledge', '160 questions (from October 2025)', '160 minutes', 'Within timed paper', 'Clinical medicine, evidence/statistics and organisation. Do not use the old 200-question / 190-minute specification.'),
 ('SCA / simulated consultations (clinical)', '12 consultations', '12 minutes each', 'See current candidate timetable', 'Fixed rest/pilot count not verified on the current summary; check session instructions.')],
 ['https://www.rcgp.org.uk/mrcgp-exams/applied-knowledge-test/akt-introduction', 'https://www.rcgp.org.uk/mrcgp-exams/applied-knowledge-test/changes-to-the-akt-timetable', 'https://www.rcgp.org.uk/mrcgp-exams/simulated-consultation-assessment']),
'mrcgp-int': ('International — MRCGP [INT.]', [
 ('South Asia AKT / written', '200 questions', '3.5 hours', 'Within timed paper', 'South Asia specification only; other accredited regional examinations vary.'),
 ('OSCE / clinical', 'Region-specific; current count not verified here', 'Confirm regional candidate regulations', 'Confirm regional regulations', 'Rest and pilot arrangements vary by region; no universal count.')],
 ['https://www.pearsonvue.com/us/en/mrcgp.html', 'https://mrcgpintsouthasia.org/wp-content/uploads/2026/07/Rules-and-Regulations-Updated-April-2026V2.pdf', 'https://www.rcgp.org.uk/mrcgp-international']),
'mccqe': ('Canada — MCCQE', [
 ('MCQ / written', '230 questions: 2 sections of 115', 'Up to 2 hours 40 minutes per section (5 hours 20 minutes testing)', 'Within timed sections', 'Scheduled break between sections; exact duration not verified here. Pilot questions included; number not published in the reviewed page.'),
 ('Former CDM / clinical decision-making cases', 'Removed from the exam from April 2025', 'Not applicable', 'Not applicable', 'No MCCQE clinical OSCE. NAC is a separate examination, not a MCCQE part.')],
 ['https://mcc.ca/examinations-assessments/mccqe/exam-day/multiple-choice-questions/', 'https://mcc.ca/news/changes-mccqe-part-i-2025/']),
'nac': ('Canada — NAC', [
 ('Clinical OSCE', '12 stations: 10 scored + 2 pilot', '11 minutes per station', '2 minutes between stations', '2–3 additional unscored wait stations. Pilot stations contain assessed tasks; wait stations are separate.')],
 ['https://mcc.ca/examinations-assessments/nac-examination/']),
'ccfp': ('Canada — CCFP', [
 ('SAMP / short- and select-answer management problems', 'Typically 40 cases; approximately 140–160 questions in the cited CFPC report', '4 hours testing', '15-minute required platform tutorial', '15-minute optional break; allow about 5 hours including administration. In 2026 up to 25% of cases use MCQ or short-menu formats; all transition in 2027.'),
 ('SOO / simulated office orals (clinical)', '5 consultations', '15 minutes each', 'Case-familiarity reading per station; confirm allocation', '12 minutes examiner marking per station in the guide; allow 2.5+ hours overall. A fixed rest-station count is not specified.')],
 ['https://www.cfpc.ca/CFPC/media/Resources/Examinations/FM-Candidate-Guide-EN.pdf', 'https://www.cfpc.ca/en/education-professional-development/examinations-and-certification/certification-examination-in-family-medicine', 'https://www.cfpc.ca/CFPC/media/Resources/Examinations/CA-Hess-FMF-Poster-44x44-Oct25-EN.pdf']),
'nzrex': ('New Zealand — NZREX Clinical', [
 ('Clinical OSCE', '12 active stations; 2 are linked to pre-reading stations', '10 minutes in each active station', '2 minutes instruction reading; 2 additional pre-reading stations for linked cases', '2–4 rest stations depending on candidate numbers. Pre-reading stations and rests are not scored active stations.'),
 ('Written prerequisite', 'Acceptable prior overseas written examination, not a NZREX written part', 'Depends on the prerequisite examination', 'Not applicable', 'Check MCNZ eligibility and validity periods.')],
 ['https://www.mcnz.org.nz/assets/NZREX/NZREX-Candidate-Handbook.pdf', 'https://www.mcnz.org.nz/registration/getting-registered/registration-exam-nzrex/']),
'frnzcgp': ('New Zealand — FRNZCGP / GPEP Year 1', [
 ('Written examination', 'Current question count not verified in the public programme page', 'Confirm current candidate handbook', 'Within timed paper', 'Do not assume the old Primex figures apply to the current GPEP examination.'),
 ('Clinical examination', 'Current station count not verified in the public programme page', 'Confirm current candidate handbook', 'Confirm current candidate handbook', 'Rest/pilot schedule not publicly verified here.')],
 ['https://www.rnzcgp.org.nz/study-with-us/study-general-practice/gpep-programme-structure/gpep-year-1/']),
'malaysia': ('Malaysia — MAFP / icFRACGP conjoint', [
 ('Part 1: AKT and KFP', 'Counts not verified on the current AFPM public pages', 'Confirm the current conjoint examination regulations', 'Within timed papers', 'Do not automatically copy Australian RACGP counts into the Malaysian examination.'),
 ('Part 2: CCE / clinical', 'Station/case count not verified on current AFPM public pages', 'Confirm current candidate regulations', 'Confirm current candidate regulations', 'Rest/pilot schedule not verified here; other Malaysian family medicine qualifications have different formats.')],
 ['https://www.afpm.org.my/part-1-conjoint-examination', 'https://www.afpm.org.my/part-2-examination']),
'singapore': ('Singapore — MMed Family Medicine', [
 ('Part 1 / MCQ', '180 questions: 2 sections of 90 in the cited 2023 handbook', 'Up to 2 hours per section (4 hours total)', 'Within timed sections', 'Confirm the current sitting handbook before relying on this dated specification.'),
 ('Part 2 / clinical and viva', '14 stations in the cited handbook; includes a logbook viva and slide questions', '30-minute logbook viva; other station timings not verified here', 'Confirm current handbook', 'Viva covers 20 cases; short-answer component uses 15 slides. Rest/pilot breakdown not verified.')],
 ['https://medicine.nus.edu.sg/dgms/wp-content/uploads/sites/30/2023/05/2023-MMed-FM-Handbook-Approved-Version.pdf']),
'usmle': ('United States — USMLE', [
 ('Step 2 CK / MCQ', 'Up to 20 questions per block; 16 blocks', '16 × 30-minute blocks; 9-hour session', '5-minute optional tutorial', 'At least 55 minutes allocated breaks; unused block/tutorial time may increase breaks.'),
 ('Step 3 Day 1 / MCQ', '232 questions in 12 blocks', '12 × 30-minute blocks; approximately 7-hour session', 'See current exam-day tutorial allocation', 'Allocated break time, not OSCE rest stations; consult current day-specific instructions.'),
 ('Step 3 Day 2 / MCQ and CCS', '180 MCQs in 9 blocks + 13–14 computer-based case simulations', '9 × 30-minute MCQ blocks; CCS cases up to 10 or 20 minutes; approximately 9-hour session', 'See current tutorial instructions', 'No live clinical OSCE component. CCS is computer-based, not an OSCE station.')],
 ['https://www.usmle.org/step-exams/step-2-ck/step-2-ck-exam-content', 'https://www.usmle.org/step-exams/step-3/step-3-exam-content', 'https://www.usmle.org/what-to-know/exam-day-information/break-time']),
'pesci': ('Australia — PESCI', [
 ('Position-specific structured clinical interview', '5 scenarios in the RACGP delivery model', '10 minutes questioning per scenario; up to 90 minutes overall interview', '3 minutes per scenario', 'No fixed rest-station schedule specified. Other approved providers may use different interview arrangements; no MCQ/EMQ/KFP paper.')],
 ['https://www.racgp.org.au/education/imgs/international-graduates/pesci-applicant-technical-guide/introduction'])
}
CSS = '<style>.exam-specs{font-size:.88rem;line-height:1.5}.exam-specs h2{color:#15803d!important}.exam-specs h3{color:#1e3a8a!important}.exam-specs .spec-table{overflow-x:auto}.exam-specs table{min-width:680px;width:100%;border-collapse:collapse}.exam-specs th,.exam-specs td{padding:7px;border:1px solid #94a3b8;vertical-align:top}.exam-specs th{color:#1e3a8a!important}.exam-specs td:first-child{color:#b45309!important;font-weight:bold}.exam-specs tr:nth-child(even){background:rgba(21,128,61,.06)}</style>'
def render_specs(ids=None):
    ids = list(SPECS) if ids is None else ids
    out = CSS + '<section class="exam-specs"><h2>Exam parts, question counts, timing and rest stations</h2><p>Official-source check: 12 December 2026. A rest/wait station, a pilot assessment and examiner marking time are different. Where an official figure could not be verified, it is explicitly left unspecified rather than guessed. Candidate instructions for your sitting take priority.</p><p><b>Practice format versus actual exam:</b> MCQ = multiple-choice question; SBA = single best answer; AKT = applied knowledge test; EMQ = extended matching set; KFP = key feature problem; SAMP = short/select-answer management problem. EMQs can support practice without being a separate official exam part.</p>'
    for id_ in ids:
        title, rows, urls = SPECS[id_]
        out += f'<h3>{html.escape(title)}</h3><div class="spec-table"><table><thead><tr>' + ''.join(f'<th>{c}</th>' for c in ['Component','Questions / active stations','Assessment time','Reading / tutorial','Rest stations, breaks and pilot items']) + '</tr></thead><tbody>'
        out += ''.join('<tr>' + ''.join(f'<td>{html.escape(c)}</td>' for c in row) + '</tr>' for row in rows) + '</tbody></table></div>'
        out += '<p>Official sources: ' + ' · '.join(f'<a href="{html.escape(u)}" target="_blank" rel="noopener">Source {i+1}</a>' for i,u in enumerate(urls)) + f' · <a href="/guide/exam-guide-{id_}">Full {html.escape(title)} guide</a></p>'
    return out + '</section>'
