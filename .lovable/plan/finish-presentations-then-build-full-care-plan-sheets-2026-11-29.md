# Finish presentations, then build full care plan sheets

## Order of work
1. Presentations first: keep the writer running in batches of 20 until the worklist shows 0 missing (369 left now, 319 with recovered drafts). Sheets that fail checks are held, then retried once. Each batch is saved as it finishes.
2. Then care plans: replace the thin "Health Assessments & Care Plans" guide at the end of Part 1 with a set of full, numbered sheets.

## Care plan sheets (last chapter of Part 1)
Every sheet uses the same layout: who's eligible, the MBS item and how often it can be claimed, what you need before you start, a step-by-step consult, a filled-in worked example, review and recall, the team and referrals (TCA replaced by GPCCMP 965/967), paperwork and consent, common mistakes, and references (RACGP, MBS Online, Department of Health).

Health assessments
- 45–49 year old (at-risk) health assessment
- 75 years and over health assessment (including the home visit version)
- Aboriginal and Torres Strait Islander health check (715), with child, adult and older-person versions
- Intellectual disability health assessment
- Refugee and humanitarian entrant health assessment
- Former ADF member health assessment
- Residential aged care: comprehensive medical assessment

Chronic condition management
- GPCCMP: preparing it (965) and reviewing it (967), general template
- Condition-specific worked plans: type 2 diabetes, type 1 diabetes, COPD, asthma, heart failure, coronary heart disease, CKD, osteoarthritis, chronic pain, obesity, dementia, multimorbidity in an older adult
- Allied health and group referrals under a GPCCMP

Mental health and other plans
- Mental Health Treatment Plan: preparing, reviewing and the consult item, with worked examples (depression, anxiety, eating disorder plan)
- Focused Psychological Strategies (links to the existing FPS chapter, no duplication)
- Eating disorder treatment and management plan
- Advance care planning and goals-of-care discussion
- Medication management review (HMR/RMMR) referral
- Case conferencing and multidisciplinary care in residential aged care
- NDIS and Centrelink supporting evidence linked to a plan

## Technical details
- Store the sheets as static files in the existing guide format, loaded one sheet at a time when opened. Keep the current care-plans guide at its present link and S number, and add the new sheets after it without renumbering anything.
- Write the sheets at development time only with the existing writer model; the published app makes no AI calls. Each sheet is labelled "AI-drafted, unreviewed".
- Check every MBS item number against the existing mbsItems test list. Any number not on that list gets a note asking the owner to verify it. Extend the test so the retired items 721/723 can't come back.
- Generic medicine names only; the brand-name check runs on every new sheet.
- Coverage on the dashboard counts the new care plan sheets once they're saved.
