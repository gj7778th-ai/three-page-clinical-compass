# Rewrite presentation sheets to the new templates

Goal: bring every presentation sheet's own wording up to the owner's Template A/B/C rules (13 Dec 2026), without renumbering or deleting anything.

## What changes for readers
- Clinical sheets (Template A): each discriminating question shows the likely answers, what each answer points to, and why it matters. Each test says why it is ordered, what a positive result looks like and how it changes care. Each differential row carries its own features, clues, tests and treatment. Medicines list dose, route, frequency, duration, side effects, cautions and monitoring. Safety advice is set out as red / amber / green.
- Non-clinical sheets (Template B): CONTEXT history, issue and needs table, legal/ethical duties, sample wording, forms/letters needed, agreed actions and follow-up. No examination, tests, differentials or medicines unless a real clinical concern appears.
- Mixed sheets (Template C): the clinical parts plus the paperwork/statutory parts.
- Sections that don't apply are left out rather than filled with filler.

## Order of work
1. Pilot 10 sheets (chest pain, headache, back pain, sore throat, carpal tunnel, a certificate, a WorkCover visit, a Centrelink form, a counselling visit, a diabetes sheet). Check them in the browser before going further.
2. Then work chapter by chapter, starting with the owner's priority chapters, in batches.
3. Run the accuracy checks after each batch (no cross-topic rows, no brand names, no invented references or doses, matching columns).
4. If writing credit runs out, keep finished sheets and report how many remain.

## Technical details
- New `--template-rewrite` mode in scripts/generate-presentations.mjs that writes only the new fields (questionLinks, investigationRationale, ddxRows, safetyNet RAG, Template B fields) to drafts/ai-generated/pres. Existing words stay, and the change is applied append-only via enrich-presentations.mjs (backups already exist).
- The writer prompt includes docs/consultation-template-rules.md and docs/presentation-cascading-templates.md. Template choice comes from consultTemplate() in src/lib/nonClinical.ts.
- Sheets.tsx / HistoryFull.tsx render the new fields where they exist and fall back to the current layout otherwise.
- New gate in checkSheet: only template-appropriate sections, doses must name a source, no unmatched rows.
- Development-time writing only (openai/gpt-6.1-terra). The published app makes no AI calls.
