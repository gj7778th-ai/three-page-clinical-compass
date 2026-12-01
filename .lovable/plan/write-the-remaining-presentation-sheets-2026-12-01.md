# Write the remaining presentation sheets

## Where things stand
- 91 presentations still have no sheet. Drafts recovered from earlier chats cover 43 of them; the other 48 need writing.
- The chapters you picked earlier are written first.

## What happens
1. Load the 43 recovered drafts that pass the checks.
2. Write the other 48 sheets in background batches of about 10. Each sheet uses the usual layout:
   - history: SOCRATES, then discriminating questions, then systems review
   - all causes, common to critical
   - all medicines, generic names only
   - GP domains and safety-netting
3. Load each batch once it passes the checks. Sheets keep their P numbers and carry the "AI-drafted, unreviewed" label.
4. Open a sample of the new sheets in the browser to check they display, then report the final count.

## Technical details
- Worklist: scripts/presentation-worklist.mjs; recovered drafts go through scripts/review-queue.mjs and scripts/import-presentations.mjs.
- Writing: scripts/run-presentation-batches.mjs → scripts/generate-presentations.mjs with openai/gpt-6.1-terra, writing to drafts/ai-generated/pres. Each sheet must pass checkSheet and the import validator.
- No runtime AI. P numbers stay as they are in src/data/presentation-numbers.json.
