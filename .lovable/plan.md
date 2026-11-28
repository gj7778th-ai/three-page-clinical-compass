# Fill missing sections on the remaining converted sheets

## Current state (checked 28 Nov)
- 519 converted sheets still have "To be completed" gaps: 427 presentations and 92 conditions. The earlier figure of 468 left out the 51 flagged drafts and the condition drafts.
- 8 sheets are filled and in the atlas. They are marked "AI-drafted, unreviewed".

## What "done" means
AI can write the missing sections, but it cannot review them. Every filled sheet goes into the atlas marked "AI-drafted, unreviewed" and stays that way until you check it. When the work is finished there will be no sheets with gaps, but you will still have 519 sheets to review.

## Batches
1. Flagged presentation drafts first (45 left), then the rest of the presentations in P-number order, then conditions in C-number order.
2. Each batch is about 10–15 sheets, written to your saved rules:
   - SOCRATES first, then discriminating questions, then systems review
   - every possible cause
   - all medicines by generic name with doses, including children, pregnancy and IV
   - all synonyms
   - GP domains
   - time-bound safety-netting
   - Australian references
   - non-clinical frameworks for administrative and mental health topics
3. Recovered draft wording is kept as it is. Only the gap fields are filled, and each one is recorded as AI-drafted.
4. Each batch must pass the importer checks before it loads into the atlas.
5. After each batch I add a short list of clinical points to check to the review file, as I did for the first 8.
6. I open one sheet per batch in the app to confirm it shows correctly.

## Cost and pace
Each batch uses credits. About 40 batches are needed, so this will take many turns. Each "go" continues from where the last batch stopped.

## Technical details
- Fills: drafts/chat-extracts/ai-fills/batch-NN.json, applied with scripts/apply-ai-fill.mjs. It replaces marker fields only and records aiDrafted[].
- Loading: scripts/review-queue.mjs, using the existing owner approval (28 Nov), then the standard importers with exclusive create. P and C numbers stay as they are.
- Running list of review flags: .lovable/reviews/ai-drafted-review.md
- Progress is tracked in roadmap.md.
