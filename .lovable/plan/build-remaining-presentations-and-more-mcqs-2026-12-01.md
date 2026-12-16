# Build remaining presentations and more MCQs

## Where things stand
- Presentations: 225 catalogue items still have no sheet (177 of those have recovered drafts to build from).
- MCQs: 2,819 in Exam Studio; owner target is 5,000, so about 2,180 to go.

## What will happen
1. Presentations: run the existing presentation writer in background batches (priority chapters first, recovered drafts used as the starting point), each sheet in the standard multi-page layout — SOCRATES → discriminating questions → systems review, all causes by frequency, all generic medicines with doses, GP domains, safety-netting. Every sheet passes the existing quality checks, loads with its current P number, and is labelled "AI-drafted, unreviewed".
2. MCQs: run the MCQ writer in parallel batches of 20 with the existing style guide and quality gates — long tricky stems, plausible same-type options (including compound medicine + exercise/diet/procedure options), 30/30/25/15 diagnosis/management/investigation/treatment mix, a share of hard items, 40/40/20 difficulty. Items failing the gates are dropped.
3. After each round, import into Exam Studio (keeping the uploaded pool so the bank never shrinks), rebuild the coverage counts, and spot-check a few new sheets and questions in the browser.
4. Continue until the presentation worklist is empty and MCQs reach 5,000, or report exact counts reached if the session ends first.

## Technical details
- `scripts/run-presentation-batches.mjs` → `drafts/ai-generated/pres` → `scripts/import-presentations.mjs` (validated, exclusive create).
- `scripts/run-exam-batches.sh` (MCQ only, plus `--hard` block) → `scripts/import-exam-studio.py` with `/tmp/pool/uploads-pool.json`.
- Development-time AI only (openai/gpt-6.1-terra); the published app still makes no AI calls.
