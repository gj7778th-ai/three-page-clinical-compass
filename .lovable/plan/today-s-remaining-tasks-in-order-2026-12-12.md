# Today's remaining tasks, in order

Done today: history questions now suit each topic, the "beyond SOCRATES" guide, the teaching pictures, the pathology pictures moved to the Atlas, leaflet wording, longer KFP cases, easy-first ordering and the front-page career lines.

## Order of work
1. **Exam question quality.** Bring short and over-long MCQ and EMQ scenarios to 45–95 words. Fill the 2 EMQ sets and 5 KFP questions that are missing options. Repair the 455 held-back MCQ drafts. Keep every answer key, ID and original wording.
2. **Right/wrong notes.** Short explanations for 24 MCQs, 745 KFP questions and 267 EMQ sets.
3. **StAMPS.** Rural opening and three clear questions. Short CCE, OSCE and StAMPS scenarios expanded to 3–6 lines, with the original stations kept.
4. **Picture controls.** An Upload/Replace button for the owner and editors on each picture, Save for review notes, and Save/Delete/Restore for captions.
5. **Patient leaflets.** Grow from 420 to about 530, with country-neutral wording and no help-line block.
6. **Exam-specific priority.** Your chosen exam changes which items come first. Everything stays open to subscribers.
7. **Owner discounts (10–80%) and free codes.** Test them end to end through the existing payment path.
8. **Source checks.** Finish the MCPS, CHECK and Faridah batches. Check the genetics wording difference. Attach only Brisbane PHN pictures that match.
9. **Everyday Non-Clinical sheets.** Show ticks only on these sheets.

## Still waiting on you
- A card payment test
- The contact mailbox
- Sign-in on the live domain
- The two course app addresses
- The decision on the six eye-sign photos

## Technical details
- All writing happens at build time through `generate-exam-items.mjs` and `import-exam-studio.py`, with `/tmp/pool` and the existing quality gates. There is no AI in the running app.
- Leaflets go through `leaflets.json` and then `build-patient-leaflets.mjs`.
- Discounts use the Stripe coupon path in `payments.functions.ts`.
- Each item is ticked in `roadmap.md` and committed.
