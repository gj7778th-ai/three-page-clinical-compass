# Recovered conditions, then never-written presentations

## Order
1. The 92 recovered condition drafts, as full, detailed sheets with every section written out. They are numbered by C number.
2. Then the presentations that were never written: 482 at the last coverage check, numbered by P number. These have no draft, so the whole sheet is written new.
3. The 40 flagged and 385 other recovered presentations stay on the list. They come after this, unless you say otherwise.

## Rules for every sheet
- All sections follow your saved rules:
  - all synonyms and eponyms
  - every possible cause
  - all medicines by generic name with doses, including children, pregnancy and IV
  - Australian GP domains
  - time-bound safety-netting
  - SOCRATES, then discriminating questions, then systems review for presentations
  - non-clinical frameworks for administrative and mental health topics
- Content comes from credible sources (RACGP, TG, AMH, Immunisation Handbook and others), listed at the bottom of each sheet.
- Each sheet loads straight into the atlas marked "AI-drafted, unreviewed" and stays that way until you review it.
- Points worth checking go into the running review list.

## Pace and cost
About 1–2 full sheets per turn. That is around 50–90 turns for the conditions and around 250–480 for the presentations. Each "go" continues where the last one stopped, and each one uses credits.

## Technical details
- Conditions: AI fills go in drafts/chat-extracts/ai-fills, applied with apply-ai-fill.mjs, then loaded through the review queue and import-conditions.mjs (create-only).
- New presentations: write complete sheet JSON in drafts/ai-new/pres/NNNN.json with review "AI-drafted, unreviewed" and aiDrafted ["all"]. Import with scripts/import-presentations.mjs (catalogue ID and title checks, exclusive create, no renumbering).
- AGENTS.md: update the import-presentations rule so AI-written sheets are allowed when they carry the review label (owner decision 28 Nov 2026).
- Keep a worklist of missing P numbers from atlasCoverage, and track progress in roadmap.md.
