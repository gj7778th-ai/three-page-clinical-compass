# KFP practice: show the full cases, not the one-line originals

## What I found
- The original KFP bank has 951 cases. 950 of them have a scenario shorter than 45 words, most only 10–20 words.
- 613 of these already have a full-length rewritten version in the main bank, with a named patient, setting, observations and findings. Practice still shows the one-line original, because the loader always keeps the original wording and uses the full version only for marking detail.
- 337 one-line cases have no full version yet: 201 in batch B47, 53 in B45, 76 in B36–B38, and 7 others.

## Steps
1. **Show the full case where one exists (613 cases).** When an original KFP scenario is under 45 words and its full version is 45 words or more, practice and mock papers show the full scenario. The case number, questions, answer key and marking stay exactly as they are. Your own saved edits still take priority.
2. **Write full cases for the remaining 337.** Run the existing KFP expander on these cases only, following your rules:
   - 3–7 lines (45–130 words), a named patient and an Australian GP setting
   - a neutral title, no giveaways, and the answers unchanged
   - each case must pass the existing quality checks before it is merged into the main bank

   This writing uses workspace credit at development time. If the credit runs out part-way, I'll keep the cases already finished and tell you how many are left.
3. **Count check.** Afterwards, no KFP in practice should show a scenario under 45 words. I'll confirm this with a script across the whole merged bank and by opening a B47 case in the browser.

## Technical details
- src/lib/examStudio.ts, after attaching generatedSource for KFP rows: if the original scenario has fewer than 45 words and twin.scenario has 45 or more, set item.scenario = twin.scenario and keep original_scenario. applyItemEdits still runs afterwards.
- Add a test for the swap rule (a short original with a long twin swaps; a long original stays; no twin stays).
- Run scripts/generate-exam-items.mjs --kfp-expand limited to the 337 IDs, then import-exam-studio.py with the pool directory, as AGENTS.md requires.
- Update roadmap.md and commit.
