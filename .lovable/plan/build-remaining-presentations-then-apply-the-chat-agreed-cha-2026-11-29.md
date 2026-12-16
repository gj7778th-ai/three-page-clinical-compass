# Build remaining presentations, then apply the chat-agreed changes

## Step 1 — Build the remaining presentations (first)
- Re-run the worklist audit to get the true list of presentations still missing (saved files are the source of truth).
- Generate them in batches with the existing development-time generator (non-Astra model), recovered drafts used first where they exist.
- Every sheet follows the standard layout: SOCRATES → discriminating questions → systems review; ABCDE first only when unstable; exhaustive differentials, all generic medicines, synonyms, GP domains, safety-netting, references at the bottom.
- Non-clinical, ethical and mental-health topics use statutory, MSE, capacity and risk frameworks instead of clinical templates.
- Textbooks (Crash Course etc.) are only skimmed for standout facts, rewritten in own words and cited; Australian sources lead.
- Each batch must pass the sheet checks and import validator; loaded sheets show "AI-drafted, unreviewed". Existing P numbers never change.
- Stop point: when the worklist reports zero missing presentations (or credits run out — progress is saved per batch).

## Step 2 — Then implement the changes agreed in chat
1. Two-tier GP domains section on presentation sheets: Essential (E1–E8, always shown) and Preferable (P1–P10, with "Triggered" badges per presentation and a show-triggered-only toggle).
2. New Part 1 chapter "Everyday Non-Clinical Scenarios"; move non-clinical presentations there without renumbering.
3. Three new presentations: penile rash; unwanted pregnancy; heavy bleeding with contraceptive implant in situ after a year.
4. Move specialty guides out of the old procedures/skills area into their specialty chapters, keeping S numbers and links.
5. Part 3 renamed "Practical Procedures and Skin Surgery and Treatments in General Family Practice", with procedure sheets built from the uploaded procedure archives (rewritten, standard procedure template, PR numbers, search by domain).
6. Exam Studio: load uploaded question sources as static data with names, wording and order changed; zero AI after publishing.

## Technical details
- Worklist: scripts/presentation-worklist.mjs; runner: bun scripts/run-presentation-batches.mjs; import via scripts/import-presentations.mjs.
- Domain tiers stored in src/data/refs/gpatlas.json, read through src/lib/gpAtlas.ts.
- Chapter moves via src/lib/chapters.ts tags; numbering kept in src/data/presentation-numbers.json.
- Generation uses credits; if they run out, the run stops cleanly and resumes from the next batch.
