# Keep building, and the cost of Conditions

## Do Conditions take credits?
Yes. 474 of the 4,658 conditions are written. Writing the other 4,184 needs AI writing, which costs credits, at about the same rate as a presentation sheet. Anything that only uses sheets already written costs no writing credit: showing, checking, numbering and linking them. Conditions stay on hold until you ask for them, so none get written in this plan.

## Building next
1. Save any sheets the finished writing run added after the last save, then check a sample in the app on a computer screen and a phone.
2. Load the exam drafts that pass the quality checks into Exam Studio. Leave out the questions whose scenarios are under 3 lines, and check that there are no duplicate scenarios, the names are OSCE and CCE, and original stations are unchanged. This costs no writing credit.
3. Make the topic coverage list for AMC, CCFP and the other colleges, by exam format, and save it in Files. This is free.
4. Free fixes: black eye bars on patient photos, the error on the clinical picture atlas guide page, Step 11 cards on phones, Atlas home tiles, double banners on some pictures.
5. Only after that, restart the stopped AMC and college question writing in runs under one hour. This uses credits and stops cleanly when credits run out.

## Technical
- Exam import: `python3 scripts/import-exam-studio.py /tmp/pool` with uploads-pool.json copied there, EXAM_UPGRADES off.
- Coverage: a new `scripts/exam-topic-coverage.mjs` writes to /mnt/documents.
- Restarts use `run-bank-topics.sh` and the AMC gap run with `--offset`.
