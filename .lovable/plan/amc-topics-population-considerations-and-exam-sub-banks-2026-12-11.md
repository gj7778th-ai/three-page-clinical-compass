# AMC topics, population considerations and exam sub-banks

## 1. Age and population groups on every presentation
Most clinical sheets (2,201 of 2,225) already have a "Special populations" box, but many cover only one or two groups. Each clinical presentation gets checked for these groups, adding only the ones that apply and are missing:
- **Age groups:** neonates and infants, children, adolescents (confidentiality and consent), pregnancy and breastfeeding, older adults (frailty, falls, polypharmacy, cognition).
- **Population groups:** Aboriginal and Torres Strait Islander peoples (cultural safety, earlier screening, rheumatic heart disease where relevant), migrants and refugees (interpreters, imported infections), rural and remote patients (access, retrieval), people with disability, LGBTIQ+ people, people experiencing homelessness or in custody.

Existing wording is never changed; new lines are added and marked "AI-drafted, unreviewed". Non-clinical sheets only get the groups that make sense (e.g. interpreters, capacity, minors).

## 2. AMC topics from your upload
- Compare every topic in the upload (common topics, unusual topics, ethics and medicolegal, examination, procedures, investigation interpretation, Australian-specific, telephone and on-call) against the Book.
- Topics that are missing become new presentations in their proper chapters, written in the usual sheet format with new P numbers (existing numbers unchanged), and tagged as AMC topics.
- Topics already covered are tagged AMC on their existing sheet.
- A Book page "AMC topics" lists all of them by discipline, with links.

## 3. Exam sub-banks in Exam Studio
A new "Banks by exam" panel in Exam Studio, with one sub-bank per exam:
- **AMC Clinical (built now):** about 200 new original stations to start, in the AMC format: 2 minutes' reading, 8-minute task, candidate instructions, patient script with information given only when asked, findings, results, model answer, marking domains and critical errors. They follow your upload's blueprint proportions (adult medicine, surgery and emergency, women's health, paediatrics, psychiatry, focused examination, investigations, ethics and medicolegal, unusual presentations, counselling, telephone/on-call, procedures), with difficulty 20/50/25/5. More batches can follow towards the 1,000-station target.
- **AMC MCQ:** existing MCQs tagged to the AMC blueprint and shown as their own sub-bank.
- **Other exams (PLAB 2, NAC/MCCQE, NZREX, MRCGP, MRCGP International, FRACGP, FACRRM, FRNZCGP, CCFP):** each sub-bank appears now, filled with existing items that fit that exam. New exam-specific stations, written to differ in task and setting as your upload describes, are added in later batches.
- Existing questions, answers and numbering are unchanged; current Exam Studio formats stay as they are.

## Order of work
1. Population audit and additions (runs in the background).
2. AMC topic comparison, new presentations and tags, AMC topics page.
3. Exam sub-banks panel, AMC tagging, first 200 AMC stations, import and checks.
4. Spot-check if maintenance mode allows; save.

## Technical details
- Populations: extend scripts/enrich-presentations.mjs (append-only, keys recorded in aiDrafted[]) to add missing `specialPopulations` groups; category C sheets limited to applicable groups.
- AMC topics: source text from the upload is reworded, never copied; new catalogue entries via catalogue.json + presentation-numbers.json and generate-presentations.mjs --only; AMC tag list in src/data/refs/amc-topics.json.
- Sub-banks: `exams` tag array on items (set by importer from a mapping in scripts/exam-banks.py), filter in exam-studio.tsx; AMC stations written by generate-exam-items.mjs with a new `--amc` format through the existing station gates and import-exam-studio.py from /tmp/pool.
- All new writing at development time with the project's writing model; zero runtime AI.
