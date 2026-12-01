# Load the remaining presentation drafts

67 drafts loaded a few minutes ago. 7 are still waiting:
- 3 new drafts written since then (catalogue items 1717, 1718, 1719).
- 4 held back because they failed checks:
  - 1789: organ donation discussion after a family death
  - 1965: trauma symptoms after witnessing a death
  - 1776: "He's a little terror" (child behaviour)
  - 1972: "I'm worried about my drinking"

## Steps
1. Load the 3 new drafts through the normal checks, marked "AI-drafted, unreviewed".
2. For 1789, 1965 and 1776: they lack the ABCDE emergency block, which the checks require for clinical sheets. These are mental-health or non-clinical topics, where your rules say to leave ABCDE out. They should load the way other mental-health and non-clinical sheets do, with a risk/MSE block in place of ABCDE. Each sheet is checked for the right type first.
3. For 1972: one medicine is missing its PBS entry. Rewrite only that sheet's drug table during development to add PBS status, then load it.
4. Check one new sheet, plus the Contents, Symptoms and GP domains pages, in the browser. Report how many loaded and anything still held back.

Links to presentations not written yet stay greyed out as "coming soon", so no page shows a 404. The background writer keeps adding sheets, and new ones need this same loading step.

## Technical details
- Copy the missing drafts to /tmp/newpres, then run bun scripts/import-presentations.mjs (dry-run, then --write).
- For the triage.abcde failures, check how existing mental-health/admin sheets pass, either an empty abcde array or an adminKind route. Give the drafts an abcde: [] with an MSE/risk section, matching existing accepted sheets, and never invent emergency content.
- For 1972, run generate-presentations.mjs --only 1972 or a targeted fix of drugs[].pbs, then re-validate.
