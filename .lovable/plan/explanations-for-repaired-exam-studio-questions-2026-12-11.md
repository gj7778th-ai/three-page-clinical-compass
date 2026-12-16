# Explanations for repaired Exam Studio questions

## What the reader will see
After checking an answer, each repaired question shows:
- **Why this is correct** — 1–2 sentences on the key clue in the case and the guideline point behind it.
- **Why the others are wrong** — one short line per wrong option (MCQ, KFP) saying what case detail rules it out, or when it would be right instead.
- EMQ: each case keeps its brief explanation, plus one line naming the nearest look-alike option and why it does not fit.

Nothing shows before the answer is checked, so no clues leak.

## Which questions
Only the questions changed by the recent length and option repairs (about 1,300 MCQs, 150 EMQ sets and the KFPs whose options were topped up). Their existing explanations stay; the new notes are added beside them.

## Rules the writing follows
- Concise: correct-answer note ≤ 45 words, each distractor line ≤ 25 words.
- Generic medicine names only, Australian guidance first, no sources or book names shown.
- Correct answers, options, order and question numbers never change.
- Every note is checked to name its own option and to keep the case's numbers; failures are left out, not published.
- Written once at development time; the app makes no AI calls.

## Steps
1. Mark the repaired questions using their repair records.
2. Write the notes in batches, checking each batch.
3. Add them to Exam Studio and show them in the answer panel of practice and mock results.
4. Check a sample MCQ, EMQ and KFP in the browser before and after checking an answer.
5. Also: add the 420 finished patient leaflets (all now pass the detail check) to the Patient Information tool.

## Technical details
- New optional fields: `option_explanations: string[]` (aligned to `options`, empty at the correct index) on MCQ/KFP; `nearest_miss` on EMQ vignettes.
- Writer: new `--explain` mode in scripts/generate-exam-items.mjs (openai/gpt-6.1-terra), keyed by `repair_key`/`tk`, output drafts/ai-generated/exam/explain-*.json; merged last by import-exam-studio.py without touching keys.
- Gate: array length equals options, word limits, brand-name filter, sameClinicalNumbers.
- UI: render in the existing explanation block of the Exam Studio card and mock review; owner/editor edits via ExamItemEditor still work.
- Test: small check that merged items keep `correct_index`/answers identical and notes align with options.
- Leaflets: copy /tmp/leaflet-work outputs into public/tools/patient-info and drafts, run test_patient_leaflets.py.
