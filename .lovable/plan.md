# Use the four GP Atlas templates on every sheet

No AI credits needed. Everything is copied from your files into the app as fixed text. The background writer keeps running.

## What the templates add

1. **GP Domains chapter (1,800 presentations).** Each presentation gets 18 GP responsibilities in three columns: **Ask**, **Assess / Act**, **Document**. Some rows are marked "focused" for that type of presentation, e.g. chest pain: anticoagulants, nitrates, driving. Pelvic pain: pregnancy, coercion, STI screening.
2. **Consultation Workbook v4 / App v3.** A seven-step layout for administrative, legal, certificate, WorkCover, telehealth and public-health visits: Purpose, Evidence, Consent, Legal checks, What can be done today, Safety and follow-up, Documentation. Each step has the question to ask and the action to take.
3. **Pattern → diagnosis boxes by family.** For example, chest pain: "Exertional pressure with sweating → ACS → ECG and ED". Each family also says which test to choose and when *not* to image (e.g. no routine brain scan for typical migraine).
4. **Curriculum tags.** Every presentation carries its system, curriculum unit and group.

## How the sheets change

- **Last page, panel 13 (GP Domains):** the generic prompts are replaced with that presentation's own 18-row Ask / Assess / Document table. Focused rows are highlighted. The table packs tightly in small type, so the page doesn't get longer.
- **Non-clinical sheets** (forms, Centrelink, insurance, ethics, complaints, telehealth admin): the seven-step workbook replaces the hidden clinical triage. ABCDE and alarms stay off, as you asked earlier.
- **Page 1 (Step 1 / variant box):** adds a "Pattern → likely cause → action" strip from the family boxes, plus a "Choose this test / avoid this test" line on the tests page.
- **Sheet header:** shows the curriculum unit tag.
- **Part 3:** a new searchable "GP Domains — 1,800 presentations" chapter, browsable by category, with a print-page button.

## Technical details
- Parse the embedded data arrays from the 4 HTML files with Python into `src/data/refs/gpdomains.json`, `workbook.json` (admin frameworks) and `families.json` (pattern/test boxes). These load on demand.
- Match presentations to the catalogue by normalised title, then by family keyword. Unmatched sheets use the category default rows.
- New component `GpDomainsTable` replaces the generic part of `ConsultDomains` (the 10-point safety line stays). New `AdminWorkbook` is used when `isNonClinical` is true.
- Add a test: chest pain gets the cardiovascular focused rows, and a certificate presentation gets the admin workbook.
- Record the data-file rule in AGENTS.md.

## Caveat
The source itself says these rows are rule-assisted and not reviewed by a specialist. The sheets will carry the same one-line review note.
