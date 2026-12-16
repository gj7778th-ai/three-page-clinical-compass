# Write the 27 care plan sheets

## Current state
- The 27 care plan pages are listed in the Health Assessments & Care Plans chapter, but none has its written sheet yet; each currently shows an empty state.
- The writer for these sheets exists and is queued to start only after the presentation writer finishes, which is still running.

## What will happen
1. Stop waiting on the presentation writer: start the care plan writer now, alongside it.
2. Write the sheets one by one, in the chapter's order. Each sheet has the same 10 sections: who is eligible; Medicare items and how often; before you start; step-by-step consult; a filled-in worked example; review and recall; team and referrals; paperwork and consent; common mistakes; references (RACGP Red Book, MBS Online, Therapeutic Guidelines, Immunisation Handbook and condition bodies first).
3. Each sheet passes the checks before saving: all 10 sections, generic medicine names only, current Medicare items (965/967 prepare and review), and 721/723 mentioned only as retired. Failed sheets get one retry, then are held and listed.
4. Saved sheets show on their page marked "AI-drafted, unreviewed".
5. Open several sheets in the app to confirm they display, then report how many were written and any held.

## Technical details
- Run `bun scripts/generate-care-plans.mjs` in the background (skips existing files, exclusive create into public/care-plans/<slug>.html); stop scripts/run-care-plans-after-presentations.sh to avoid a duplicate run.
- No app code changes expected; zero runtime AI unchanged.
