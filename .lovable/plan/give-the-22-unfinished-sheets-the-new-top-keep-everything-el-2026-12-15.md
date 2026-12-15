# Give the 22 unfinished sheets the new top, keep everything else as it was

## What the user gets
The 22 sheets whose update failed (997, 1062, 1216, 1217, 1225, 1227, 1231, 1234, 1388, 1627, 1630, 1634, 1650, 1688, 1790, 2657, 2762, 2764, 2769, 2879, 2960, 3118) keep their original content exactly as before the rewrite began. Only the top of each sheet uses the new format: the patient's words, clinical title, system, visit type, other wordings, the well/unwell decision and red flags.

## Finding
The new top block is built automatically from each sheet's existing title and red-flag list, and it already appears on every sheet, these 22 included. No sheet needs rewriting and no credits are needed. Step 11 on these sheets is also built automatically from their existing differentials.

## Steps
1. Open several of the 22 sheets (one clinical, one advisory, one mental health) in the preview and confirm the new top shows and the rest matches the original.
2. Confirm none of the 22 files changed since before the rewrite (compare with git history).
3. Mark the 22 as finished "new top, original body" in the roadmap and stop all further automatic retries for them.

## Technical details
- Top block: `src/components/SheetOpening.tsx`, rendered unconditionally from `Sheets.tsx` line 120; no `template` data required.
- Exclude the 22 IDs from `scripts/template-rewrite.mjs --all` (skip list) so later batches do not retry them.
- No data, schema or AI calls.
