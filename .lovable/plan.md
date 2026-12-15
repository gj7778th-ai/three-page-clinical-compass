# Resume exam-writing runs without paying twice

## What changes
Every college-topic run records each finished topic right after its questions are saved. If a run is cut off, by the one-hour limit, running out of credits or a restart, the next run skips everything already written and carries on from the next topic. Topics that failed the checks get two more tries, then they're set aside so they don't keep using credit.

The run in progress keeps going. Once this is in place, its finished topics are read back from the drafts already saved, so nothing gets written again.

## Steps
1. Add a checkpoint record kept with the project files, not in temporary storage, holding one entry per bank, format and topic. Each entry shows whether the topic is done or how many times it has been tried.
2. The writer reads the record at the start, skips finished topics, and writes the entry straight after each draft file is saved.
3. Backfill the record from the existing drafts, which already carry their bank and topic, so the AMC topics written today count as done.
4. The run script resumes topic by topic instead of format by format, and stops cleanly when credits run out.
5. Add a small test: a finished topic is skipped, a failed topic is retried at most three times, and a stop mid-run resumes at the next topic.
6. Restart the gap run on the new checkpoints and save the record together with the drafts at each save.

## Technical
- File: `drafts/ai-generated/exam-checkpoints.json`, keyed `{bank}|{fmt}|{topic}` → `{done:true}` or `{tries:n}`. It's written atomically (to a temporary file, then renamed) after the `wx` draft write.
- In `generate-exam-items.mjs`, when `--bank` is set, the topic list becomes the not-done topics, so `c` indexes that list rather than `(c+offset)%len`.
- The backfill is a script, `scripts/backfill-exam-checkpoints.mjs`, that reads `exams` plus the topic text from the drafts.
- `run-bank-gaps.sh` drops the per-format done file.
- The same helper covers `--fix-flagged`, which already has a per-key done file.
- The test goes in `src/test/examCheckpoints.test.ts`.
