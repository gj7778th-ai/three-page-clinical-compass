# Keep filling sheets, loading without prior review

## What changes
- Every filled sheet that passes the importer checks loads straight into the atlas. It does not wait for your approval.
- Each sheet keeps the red "AI-drafted, unreviewed" notice until you review it later.
- Content follows credible Australian sources: RACGP, Therapeutic Guidelines, AMH, Australian Immunisation Handbook, ASHM, RANZCOG and state health guidance. BMJ Best Practice and Geeky Medics supplement these. Each sheet lists its references.
- Points that need checking keep going into the running review list.

## Order
1. The 41 flagged presentation drafts left
2. The other 385 recovered presentations
3. The 92 recovered conditions, as full, detailed sheets
4. After those: new presentations, conditions and Part 3 procedure sheets

## Pace
About 1–3 sheets per turn, because most drafts are nearly empty. Each "go" continues where the last batch stopped, and each one uses credits.

## Technical details
- Fills go in drafts/chat-extracts/ai-fills/batch-NN.json and are applied with scripts/apply-ai-fill.mjs.
- Loading uses review-queue setReview('approved'), then loadApproved. Files are create-only, and P and C numbers stay as they are.
- AGENTS.md: replace the rule requiring owner approval before load with auto-approval for AI fills that pass checks, keeping the review label.
