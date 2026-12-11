# OSCE marking checklist and examiner prompts for the surgical examination sheets

## What you will see
Each of the 12 surgical examination sheets (wound, ulcer, lump, lymph glands, thyroid, salivary glands, abdominal lumps, inguinal hernia, scrotum, veins, peripheral arterial disease, foot ulcers and deformities) plus the breast sheet gets two new sections near the end, before "Exam tips":

1. **OSCE marking checklist** — a table of 15–25 tick items in exam order: introduction, consent, chaperone, exposure and positioning; inspection; palpation; special tests named for that sheet (e.g. cough impulse, deep ring occlusion, Trendelenburg tourniquet, Buerger's test, transillumination, Pemberton's sign); completing the examination; summary to examiner. Each row marked Done / Partly / Not done, with critical items (e.g. chaperone for breast and scrotum, comparing both sides) flagged as must-pass.
2. **Common examiner prompts** — 6–10 questions examiners typically ask after the station (e.g. "How would you tell a direct from an indirect hernia?", "What is your differential for this neck lump?", "What investigation next?"), each with a short model answer of 1–3 lines.

Existing sheet text stays unchanged; nothing is renumbered.

## Steps
1. Write the two sections for each sheet into the existing surgical source files (own words, no book names, no brand names), using the existing development-time writer with fixed headings and a check that every sheet has both sections and the required item counts.
2. Rebuild the examination sheets with the existing build script.
3. Extend the surgical sheet test to require both sections on all 13 sheets; run it and the miniCEX test.
4. Spot-check one sheet in the browser if the site's maintenance mode allows.

## Technical details
- Sources: `drafts/chat-extracts/exam-modules/surgical/*.md` and `supplements/breast.md`; insert `## OSCE marking checklist` (Markdown table) and `## Common examiner prompts` before `## Exam tips`.
- Writer: add a `--osce` mode to `scripts/write-surgical-exam-modules.mjs` that only inserts missing sections (idempotent).
- Build: `scripts/build-exam-modules.py`; test: `scripts/test_surgical_exam_modules.py`.
- Sheets stay without a review flag, per the owner's rule for examination sheets.
