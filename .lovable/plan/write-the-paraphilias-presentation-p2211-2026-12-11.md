# Write the paraphilias presentation (P2211)

## What you will get
The missing sheet "Doctor, I have sexual urges I'm worried about" (paraphilic disorders, catalogue 2960, display P2211) in Psychiatry & Mental Health, in the standard multi-page presentation format without ABCDE, marked "AI-drafted, unreviewed". Then its MCQs, an EMQ contribution and KFP cases in Exam Studio.

## Content
- History: SOCRATES-style opening adapted to urges/behaviour, discriminating questions (consent, distress, harm to others, children involved, onset, compulsivity), systems/psychiatric review; MSE and risk assessment.
- All differentials: paraphilic interests vs disorder (voyeuristic, exhibitionistic, frotteuristic, sexual masochism/sadism, paedophilic, fetishistic, transvestic), compulsive sexual behaviour, OCD intrusive sexual thoughts, mania, dementia/frontal lobe disease, medication-induced hypersexuality (dopamine agonists), substance use, intellectual disability; synonyms and older names.
- Management: non-judgemental engagement, psychological therapy, all medicine classes (SSRIs, antiandrogens, GnRH agonists) with doses, specialist referral; mandatory reporting and duty-to-warn limits of confidentiality; GP domains.

## Steps
1. Write it with the existing generator for this one item; if the model again returns prose or misses fields, fill the missing fields deterministically as done for the other 15 sheets.
2. Check the sheet passes the presentation checks and shows no ABCDE.
3. Write and load about 3 MCQs and 1 KFP from it through the normal import and checks.
4. Save.

## Technical details
- `scripts/generate-presentations.mjs --only 2960 --load` (bun), fallback `/tmp/fixload.mjs`; then `generate-exam-items.mjs --topics 2960`, import from `/tmp/pool`.
