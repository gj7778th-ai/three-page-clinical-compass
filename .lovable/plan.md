# Medical Statistics & EBM chapter — full build

## What exists now
- The Book has an Evidence-Based Medicine chapter and a Medical Statistics & EBM guide (about 16,000 words, 13 worked cases).
- The 12 EBM cards are hidden from GP Aids and link back to the EBM chapter, but are still short cards.
- Your uploaded full chapter (66 sections, calculators, 72-question exam bank) and Open EBM Atlas are not in the current uploads folder, so they must be uploaded again.

## Changes, as discussed in earlier chats
1. **Merge your full chapter in full** — all 66 sections, keeping every word and picture except your prompts; nothing in the current guide is removed. Duplicate passages are kept once.
2. **Plain explanations with examples** — every term (sensitivity, specificity, PPV, NPV, likelihood ratios, pre/post-test probability, ARR, RRR, NNT, NNH, odds ratio, hazard ratio, p-value, 95% CI, bias types, study designs) gets a short definition, formula and a GP worked example.
3. **EBM cards become full articles** — the 12 cards are expanded into in-depth articles inside the EBM chapter, with worked calculations.
4. **8 real patient case studies** — each with scenario, PICO question, differential, numbers box and evidence-based answer; replaces the brief sketches in section 36.
5. **Calculators** — 2×2 table, likelihood ratio / Fagan nomogram, NNT/NNH, shown inside the chapter and listed under Goodies and GP Aids as "Open EBM & Statistics Atlas".
6. **Exam bank** — the 72 questions (MCQs, EMQ sets, revision cases) go into Exam Studio, checked against your option and explanation rules.
7. **Layout** — coloured numbered headings, keyword colouring, scannable tables, Back/Next and Back to chapter links, owner Edit/Save tools.

## Order
Re-upload files → 1 → 2 → 3 → 4 → 5 → 6 → 7 → check on desktop and phone.

## Technical details
- Guide: public/chat-guides/medical-statistics.html, rebuilt by a deterministic script from the upload plus drafts/chapter-sources/medical-statistics-*.html; word count must not drop.
- EBM articles: src/lib/ebmAids.ts slugs kept so links stay stable.
- Calculators: standalone public/tools/ebm-atlas.html, linked from home Goodies and /gp-aids.
- Exam items: added through scripts/import-exam-studio.py, IDs unchanged for existing items.
