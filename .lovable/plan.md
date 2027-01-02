# Fix everything asked since 31 December

Scope: the requests from 31 Dec to 2 Jan that are still open. Already finished and not repeated: radiology gallery recovery (308 pictures) and backup, both security fix sets, Step 11 five columns with the mechanism text under the condition, Step 13 three columns, the six held-back pictures, picture buttons on signs.

Parts 4 and 5 stay untouched. No P number, link or picture is renumbered, removed or replaced. Nothing is published automatically.

## Stage 1 — Layout fixes (no new clinical wording)

1. Old wide tables. The previous-style layout and the mixed (Type B) layout still show the old 6-column treatment table and 8/9-column medicine table. Convert both to the new format: medicines and doses inside Initial management, and contraindications, side effects, interactions and monitoring stacked under the dose in small colour-coded type. Every existing phrase stays.
2. "Doctor, …" opening. Keep it only where the title is the patient's own words. Third-person, ethical, policy, clinician and telehealth topic titles (62 found) show their plain title.
3. Step 2A history on Type A and Type B sheets:
   - mnemonic questions first, only where a mnemonic applies (SOCRATES for pain only);
   - then only the questions the mnemonic did not already cover, with overlapping questions merged, not just identical sentences;
   - the "Focused clarification" box removed;
   - under each question: "If yes" — the possible diagnosis or cause; "If no" — what it makes less likely or does not exclude. Taken from the sheet's own wording; no invented "rules out" claims, and the line is omitted where the sheet gives nothing.
4. Mental health sheets: Step 1A "Patient looks well — what brings you in?", no Step 1B, then Step 2A as in item 3 with the mental health mnemonic first. Crisis topics (suicide or self-harm, overdose, acute psychosis, delirium) keep their immediate-safety step, because removing it would be unsafe; say so if you want that changed.
5. Pathology pictures: remove the four wrong automatic links of the Body Fluids and Laboratory Markers plate (matched only on the word "fluid"), tighten that matching to whole terms, and move Illustrated Signs Posters 9 and 11 into Pathology and Laboratory Medicine. Then scan the other automatic plate links for the same kind of false match and list what is corrected.

## Stage 2 — The 26 tele-consultation topics (P1635–P1659, P2372)

Your classification, as last stated:

- Clinical: P1635, P1642, P1648, P1658. P1658 gains the structured wound examination already in the app.
- Physical examination only: P1641 — no history and no Type A template.
- Mental health care plan preparation: P1643.
- Mixed, adapted: P1654.
- Non-clinical articles: the other 19 (P1636–P1640, P1644–P1647, P1649–P1653, P1655–P1657, P1659, P2372) — proper topic articles with no triage, ABCDE, examination or disease tables.

Content comes from your uploaded Telehealth 26 revised source and full Telehealth edition, with the 190 amendment lines applied. Billing thresholds, dates and controlled-medicine rules are only stated where a current official source can be cited; anything not confirmed is marked for your review rather than presented as settled.

## Stage 3 — Fill Steps 11 and 13 from your full Part 1 PDFs

Sources: the full Part 1 volumes Q0–Q6 (owner, 2 Jan: these hold everything needed for Step 11 and Step 13 rows and columns), plus Part 2 full and short PDFs, E1 Emergency Vol 01, Telehealth, ABG and AMC cards for Type B/C articles.

1. Read every Part 1 volume and extract each topic's Step 11 rows (condition, mechanism, cardinal features, investigations, initial management with medicines and doses, disposition) and Step 13 medicines (indication, dose, contraindications, side effects, interactions, monitoring), matched by P number.
2. Fill every empty cell and add every missing row on the matching sheet from that text. An existing cell is not overwritten; where the PDF differs from what the sheet already says, the difference is listed for you rather than changed silently.
3. Type B and C topics receive their article text the same way.
4. Doubtful matches (wrong topic, row belonging to another condition) are held and listed, never loaded.
5. A dated audit file records every cell added, every item held and why, and the count of rows still empty per sheet. No AI writing is used for this stage, so it does not depend on credits for writing; only rows the PDFs truly do not cover remain open, and they are reported.

## Stage 4 — Picture captions and labels

1. Four guides with blank labels (Clinical Picture Atlas 480, Diagnostic Imaging 275, Lifestyle 140, Cannabis Pharmacology 12): label each picture from its own heading, table row or source register.
2. Signs chapters where pictures carry only a section heading (Physical 966, Signs volumes 403, Pathology 180, Radiology 105, Illustrated atlas 78): caption with the specific sign named in the same row.
3. The other 15 guides with no visible captions: add a caption from the nearest heading or figure text.
4. Where no reliable name can be found, the picture keeps the existing "Add caption" button for you and is counted in the report; nothing is guessed.
5. Your saved captions, replacements and Hide choices are left as they are.

## Stage 5 — Checks and report

- Tests updated for each rule changed (column sets, "Doctor" wording, question order and no repeats, mental health opening, the 26 classifications, plate placements, caption counts); also repair the older sheet 505 check.
- Desktop and phone checks, signed out, on one sheet of each kind: clinical, mixed, mental health, crisis mental health, ethical, each telehealth group, two signs chapters and the gallery.
- Report with exact counts: sheets changed, cells added, items held, captions added, pictures still uncaptioned, and anything not done.
- Memory rules updated for the new history order, mental health opening and telehealth classification.

## Technical details

- Layouts: `src/components/Sheets.tsx` (lines ~318, ~355), `ModifiedPresentation.tsx`, mixed layout via `src/lib/mixedSheets.ts`; reuse `Safety` and `.cp-regimen` / `.cp-safety` from `MasterSheet.tsx` and `src/styles.css`.
- "Doctor": `patientWords()` in `src/lib/sheetHeader.ts`, used by `masterTemplate.ts`, `MasterSheet.tsx`, `Sheets.tsx`, `PresentationBanner.tsx`; add a first-person test on the title.
- History: `MasterSheet.tsx` line ~74 (clarify box), `masterTemplate.ts`, `historyTemplate.ts`, `questionLinks` for the yes/no lines; overlap merge by normalised key terms.
- Mental health: `src/lib/nonClinical.ts`, `SheetOpening.tsx`, `mentalHealthTriage`.
- Telehealth: `src/data/pres/2613–2637.json`, `3121.json` (all currently `template: "A"`); type and exclusion lists in `nonClinical.ts`, `mixedSheets.ts`, `workInjury.ts`; P1641 reuses the examination module renderer; P1643 follows the existing Mental Health Treatment Plan guide.
- Plates: `src/data/refs/plate-links.json` and its builder; group field in `public/data/uploaded-clinical-plates.json` via the regroup script.
- PDF extraction: new deterministic script writing to `drafts/` first, loaded through the existing Step 11 apply tool and importers; audit in `docs/audits/`.
- Captions: deterministic script over `public/chat-guides/*.html` and their build sources so rebuilds keep them.
- Work is committed stage by stage.
