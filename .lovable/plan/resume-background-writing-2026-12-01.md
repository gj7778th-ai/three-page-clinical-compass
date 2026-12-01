# Resume background writing

Current state: 170 of 200 pathways written; 292 presentations still missing; full guides and the longer CCE/OSCE stations were part-way through when you pressed Stop. MCQs stay paused (cap 3,500) until presentations and guides are done.

## Order (as you asked: presentations and guides first)
1. Finish the remaining ~30 decision pathways, then the 13 full guides, then refresh the Pathways page so finished ones stop being greyed out.
2. Restart presentation writing in batches of 10 (priority chapters first: Telehealth, Trauma), loading each passing sheet with the "AI-drafted, unreviewed" label.
3. Restart the CCE and OSCE upgrades (longer briefs, more tasks, fuller checklists), swapping them in place of the originals.
4. After 1–3, resume book-based MCQs (Nasir Shah, Imran, Oxford, CHECK units) up to 3,500.

## Each batch
- Only content passing the existing quality checks goes live; no numbering changes.
- I report progress counts as batches land.

## Technical details
- Runners: `scripts/generate-guides.mjs` + `scripts/build-pathway-index.mjs`; `scripts/run-presentation-batches.mjs --batch 10`; `generate-exam-items.mjs --upgrade` for cce/osce; importer run with `/tmp/pool` holding uploads-pool.json.
- At most 4 background tasks at once.
