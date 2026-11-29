# Finish the unbuilt presentations

## Where things stand
- 458 presentations listed in the chapters still have no sheet; 408 of them have a recovered chat draft, 50 have nothing.
- The batch writer is not running at the moment.

## Steps
1. Restart the batch writer, working chapter by chapter, recovered drafts first (their own words are kept and only the gaps are filled), then the 50 with no draft.
2. Every new sheet keeps the standard layout: SOCRATES → discriminating questions → systems review, all causes, findings, investigations, all medicines by generic name, Essential/Preferable GP domains, safety-netting, references at the bottom. Non-clinical and mental-health topics use their own frameworks.
3. Each sheet must pass the existing checks before it loads; failures are retried once, then listed for you.
4. Every sheet loads marked "AI-drafted, unreviewed" with its existing P number — no renumbering.
5. Save progress in batches, then re-run the coverage count until each chapter shows no unbuilt presentations.

## Technical details
- Runner: `bun scripts/run-presentation-batches.mjs --batch 10` (worklist from scripts/presentation-worklist.mjs, model openai/gpt-6.1-terra, development time only; published app stays AI-free).
- Writing uses your credits; at about one sheet a minute this takes several hours and may pause if credits run out.
