# Top up MCQ, EMQ and KFP and fix the counts

## Where things stand (Exam Studio index today)
- MCQ: 4,279 items, but the level breakdown adds up to only 4,125 (154 items are uncounted)
- EMQ: 612 sets / 4,659 cases, but the level breakdown adds up to only 540 sets (72 sets are uncounted)
- KFP: 987 items (levels add up correctly)
- The writer script still has an MCQ target of 7,000. Your latest instruction was 5,000.
- 1,567 draft files are waiting in the writer folder. Some of them are newer than the last import.

## Steps
1. Import the waiting drafts first. This uses the normal importer with the upload pool, and every quality gate stays on. Then record the true counts.
2. Fix the count display:
   - Hard MCQs and EMQ sets with no level are added to their real level (or shown as "Hard block"), so the levels add up to the total.
   - The Exam Studio page and Progress show the same totals as the index.
   - The MCQ target is set to 5,000 everywhere.
3. Write the missing items with the development-time writer, in batches, until these targets are met:
   - MCQ: 5,000 (about 720 more). Topics come 40% from presentations and 60% from conditions, and 40% are "next step" questions. Stories are 35–60 words, with vitals, results and medicines as dot points. No source names, and every option must be plausible.
   - EMQ: 5,000 cases (about 340 more cases, in sets of 8–10). Each set has a lead-in, and about 85% ask about diagnosis, investigation or management.
   - KFP: 1,500 (about 510 more). Stories are at least 70 words, longer only when extra material is attached, and each item offers 10–15 options with 5–6 to choose.
   - Levels stay at 40/40/20. All new items are marked "AI-drafted, unreviewed".
4. Re-import after each batch, rebuild the index, and check that the shown totals match the real items.

## Technical details
- `scripts/generate-exam-items.mjs`: change TARGET.mcq from 7000 to 5000 and keep the existing gates.
- `scripts/import-exam-studio.py`: count `hard:true` items and items with no level in the `levels` breakdown. EMQ levels are counted per set, and the case counts are shown separately.
- `src/routes/exam-studio.tsx`: show level totals that match the count.
- Writer loop: `scripts/run-exam-batches.sh`, run in the background until each target is met. Copy the upload pool to /tmp/pool before every import.
