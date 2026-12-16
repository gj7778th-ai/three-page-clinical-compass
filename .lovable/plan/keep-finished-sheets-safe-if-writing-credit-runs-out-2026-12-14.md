# Keep finished sheets safe if writing credit runs out

## What happens now
- The trial batch of 30 sheets is writing into temporary space. It only reaches the app when the batch ends and I add it.
- If credit runs out partway, the sheets finished so far stay in temporary space until I add them. That space can be wiped if the sandbox pauses, which is how the 13 Dec run was lost.

## What I will change
1. Every sheet gets saved into its permanent place in the app the moment it passes its checks, instead of waiting for the whole batch to end. A batch that stops early loses nothing it finished.
2. When credit runs out, the run stops cleanly. Everything finished is saved, and I record in the to-do list how many sheets are done and how many are left.
3. The next run skips every sheet that's already complete, so it carries on where the last one stopped and nothing gets paid for twice.
4. When it stops, I'll tell you how many sheets were finished and how many are left.

## Technical details
- scripts/template-rewrite.mjs: drop TPL_OUT staging for batch runs; write the add-only `template` key straight into src/data/pres/<id>.json after checkTemplate passes (the existing non-TPL_OUT path), with no per-sheet backup copy, per the owner's no-duplicate-files preference.
- On payment_required (exit 3): finished sheets are already on disk. Run syncSheetAssets, append "done N / left M" to roadmap.md, and commit.
- The resume filter `isComplete()` already skips finished sheets.
- After the current trial ends, merge /tmp/tpl/b1 with scripts/merge-template-batch.mjs, commit, then continue with direct-write batches of about 100.
