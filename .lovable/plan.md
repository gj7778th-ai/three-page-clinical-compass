# Convert recovered chat drafts into atlas sheets

The holding folder has 435 presentation drafts and 92 condition drafts in free text, plus 11 condition drafts already in sheet format. This plan turns the free-text drafts into the atlas sheet format so they can be reviewed and loaded.

## Steps
1. Write a converter that maps each draft's headings (history, SOCRATES, discriminating questions, systems review, examination, investigations, differentials, management, medicines, GP domains, safety-netting, references, MCQs) to the matching sheet sections. It copies the drafts' own words and writes no new clinical text.
2. Check each converted draft against its catalogue number and title. Mismatches, duplicates (such as the repeated fibroid entries) and the malformed C2221 get flagged "needs edit" and are not converted.
3. Fill sections the draft left out with a visible "To be completed" marker, never with invented content, and list them on the review page.
4. Save converted sheets next to the drafts in the holding folder. Nothing overwrites an existing atlas sheet.
5. Show them on the review page with the reason each one is ready or blocked. You approve them in batches, and only approved sheets load into the atlas and coverage counts.
6. Re-run the converter as more older chats are recovered, including the 21–27 November chats.

## Technical details
- New `scripts/convert-chat-drafts.mjs`: deterministic heading-to-field mapping, writes `drafts/chat-extracts/converted/{pres,cond}/NNNN.json` with exclusive create, plus a conversion report.
- `scripts/review-queue.mjs` includes converted items and validates them with the existing importers.
- Tests: heading mapping, number/title mismatch flagging, no overwrite, missing sections marked rather than filled.
- Exam questions get split later in a separate step.
