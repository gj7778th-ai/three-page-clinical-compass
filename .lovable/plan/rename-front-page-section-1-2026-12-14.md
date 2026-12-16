# Rename front page section 1

Change the heading of the first section on the front page from
"1. GP / Family Medicine trainees, practising GPs and family medicine specialists, trainee doctors"
to
"1. Practising General & Family Physicians, Trainees and Medical Students".

Nothing else on the page changes.

## Technical details
- `src/routes/index.tsx` line 63: replace the `<h2 id="plate-gp">` text only.
- Spelling: Australian "Practising" (the request wrote "Practicing"); keep as typed if the owner prefers.
- Browser-check the front page heading.
