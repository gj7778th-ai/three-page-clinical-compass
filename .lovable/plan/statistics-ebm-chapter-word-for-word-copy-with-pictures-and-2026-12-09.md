# Statistics & EBM chapter: word-for-word copy with pictures, and named patients

## What I checked
- Your full chapter upload (66 sections, 16 parts) is mostly in the current chapter, but not all of it word for word. These parts are missing: some numbered list items (for example steps 3–5 of the "5 A's", and steps 8 and 10 of a systematic review), the "Official resource" lines, the whole table of trusted resources with links, and the numbered reference list.
- Pictures: the chapter has none of the 6 charts from your EBM Atlas upload (bell curve, the "heart attacks per 1,000 patients" picture, ROC curve, forest plot, survival curve, and the screening lead-time chart). Its 9 small drawings are mine, not yours.
- Your uploads only include those 6 charts. If the original chat had other pictures, they are not in any file I can open. I can't confirm they exist from here.
- Questions and cases use "a man", "a woman", "a 60-year-old man" and so on. About 6,500 of these appear across Exam Studio, and about 3,700 items already have names.

## What I will do
1. **Rebuild the chapter so your text comes first, word for word.** Your full chapter becomes the main body in its own order, with headings, tables, numbered lists, formulas, cases, revision questions, checklist, resource table with links, and the complete reference list. The only things left out are your prompts to the chat. My earlier extra sections (the plain-English explanations, the 8 case studies and the one-page summary) move to the end under "Additional notes", so nothing is lost.
2. **Add your 6 charts in the right places.** Each one goes beside the section it explains, with your caption. They will be copied exactly from your EBM Atlas file, and will resize on phones.
3. **Check every word.** A script compares the page with your upload, line by line. It lists any sentence, list item or table row that is missing, and the build stops until nothing is missing.
4. **Give every patient a name.** This covers the chapter's cases, the 72 statistics questions, and every MCQ, EMQ, KFP, CCE, OSCE, StAMPS, CBD and PESCI item that only says "a man", "a woman", "a boy", "a girl", "a patient" and so on. For example: "Liam, a 60-year-old man…" or "Aisha, a 34-year-old woman…".
   - The name matches the person's sex and age group. The same person keeps the same name through the whole question, its choices and its answer.
   - Names come from a varied list of names common in Australia, including Aboriginal and Torres Strait Islander, Asian, Middle Eastern and European names. No real people.
   - Items that already have a name are left alone. Question numbers, answers, marking and order stay the same.
   - The name is never a hint to the diagnosis.
5. **Check it all in the app** on desktop and phone: the chapter, the charts, and a sample of named questions in each exam type.

## Technical details
- `scripts/build-ebm-chapter.py`: render `scripts/ebm/01_Chapter.md` in full as the main body (fix the list and table-row parser that dropped numbered items and link tables). Move the earlier `build-medical-statistics.py` content and the 36b cases into an appended "Additional notes" section. Extract the 6 `<svg class="diagram">` blocks plus their captions from `public/tools/ebm-atlas.html` and insert them at their matching section anchors.
- Add a verify step: 8-word shingle coverage of every source line ≥ 1 line match (excluding the prompt line). Fail the build on any miss.
- New `scripts/name-patients.py` (deterministic, no AI): regex on `(a|an) N-year-old (man|woman|boy|girl|male|female|infant|patient…)` and "A man/woman…". Name pool chosen by sex and age band, seeded by item ID so it is stable. Replace later "he/she/the patient" leaves alone. Apply to `drafts/ai-generated/exam`, `drafts/exam-studio-src` and `studio-original` sources, then rebuild with `import-exam-studio.py` (use `/tmp/pool` with `uploads-pool.json`). The 72 EBM questions get names via `build-ebm-questions.py`.
- Keep `original_*` concealment fields consistent by applying the same mapping to them. Add a unit test that a named item keeps its ID, key and option count, and that already-named items are unchanged.
- Record in AGENTS.md: patient names are added only by `name-patients.py`, seeded by item ID.
