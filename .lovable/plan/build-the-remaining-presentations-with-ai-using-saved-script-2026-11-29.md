# Build the remaining presentations with AI, using saved scripts

## Goal
Write every presentation that has no sheet yet (482 at the last audit; the first step re-counts) using AI during development. Save the scripts in the project so the work can run again in batches. Each new sheet is marked "AI-drafted, unreviewed" and loads without waiting for review, as you decided on 28 Nov. The published app still makes no AI calls.

## Steps
1. **Worklist script:** lists every catalogue presentation with no sheet file, with its P number, title and chapter. Results are saved to a worklist file and shown on the coverage dashboard.
2. **Generator script (uses AI):** takes the next batch from the worklist (default 10) and asks the AI to write a full sheet in the existing presentation format, following your saved rules:
   - SOCRATES first, then discriminating questions, then systems review
   - ABCDE first only when the patient is unstable; administrative, ethical and mental health topics use statutory, capacity and mental state frameworks instead
   - every possible cause, including masquerades and not-to-be-missed causes
   - every medicine by generic name, with doses for adults, children, pregnancy and IV use
   - GP domains, age-appropriate preventive history, private sensitive questions, teach-back and time-bound safety-netting
   - Australian references at the bottom (RACGP, AJGP, Therapeutic Guidelines, AMH and others)
   Output goes to a holding folder first and never overwrites an existing sheet.
3. **Checks:** each sheet must have every required section, no brand names (vaccines excepted), the correct P number and title, and references. A sheet that fails is retried once, then left on a held list.
4. **Load:** sheets that pass are copied into the atlas through the existing presentation importer, with the "AI-drafted, unreviewed" notice. P numbers and links stay the same.
5. **Batch runner:** one command runs steps 2–4 until the worklist is empty or a stop limit is reached. It also writes a progress file so it can resume after an interruption.
6. **Review list:** each batch adds its points to check (doses, PBS listings, Medicare items) to the existing review list.

## Technical details
- New `scripts/presentation-worklist.mjs`, `scripts/generate-presentations.mjs` and `scripts/run-presentation-batches.mjs`. These run in development only, are never bundled, and call the Lovable AI Gateway with the default model. The key is read from the environment.
- Generated JSON goes to `drafts/ai-generated/pres/<n>.json`, which is created exclusively. Loading reuses `scripts/import-presentations.mjs`, so the existing batch validation and manifest refresh still apply.
- Add tests for the worklist and the checks. Update the AGENTS.md rule so it covers AI generation at development time.
- Cost: every sheet uses AI credits. Expect about 50 batches of 10.

## Order
Run the flagged and recovered drafts first, then the never-written presentations in chapter order. Conditions and Part 3 come later, using the same scripts.
