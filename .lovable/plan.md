# Build the empty presentations

## What I found
- Every presentation in the current Book list (2,155) already has a sheet — none are completely blank.
- 16 sheets have three or more blank panels (e.g. P0809, P1097, P1293, P1339, P1388, P1581, P1583, P1664, P1800, P1807 …). Smaller gaps are common: drug/sexual history (19 sheets), interaction alerts (15), not-to-be-missed (14), special populations (14), take-home points (14), chronic prevention (13), procedures (9), medicines (6).
- The Emergencies in Primary Care chapter has no presentations in the Book yet. Its 290-item list came in your emergency template upload, which is not stored in the project.

## Steps
1. Fill the blank panels on the 16 thin sheets, then on every sheet with a missing medicines, not-to-be-missed, special-populations, take-home, interaction or prevention panel. Existing text stays as it is; only empty panels get filled, following your rules (all medicines in generic names, every differential, all synonyms, SOCRATES → discriminating questions → systems review).
2. Add the Emergencies in Primary Care chapter to Part 1 with its presentations, numbered after the current last P number so no existing number changes.
3. Write a full sheet for each emergency presentation in batches (ABCDE first, unstable pathway, emergency medicines, handover), using your uploaded emergency references.
4. Add the "Additional Conditions from GP Textbooks" items that are symptoms or signs as new presentations, worded as patient statements, and write their sheets.
5. Check every new or filled sheet opens correctly and passes the content checks.

## Needs from you
- Re-upload GP_Atlas_Emergency_Template.zip (or the list of 290 emergency presentations) for steps 2–3. Steps 1 and 4 go ahead without it.

## Technical details
- Gap filling: new script pass over src/data/pres that writes only empty keys (ecgPatterns ignored unless the topic is cardiac), records filled keys in aiDrafted[], and validates with checkSheet.
- Emergency items: appended to src/data/catalogue.json with s="@Emergencies in Primary Care", numbers appended to presentation-numbers.json, chapter added in src/lib/chapters.ts near the top of Part 1 (LEAD in book.tsx).
- Writing via scripts/generate-presentations.mjs / run-presentation-batches.mjs (openai/gpt-6.1-terra), output drafts/ai-generated/pres → import-presentations.mjs; new numbers put in priority.json.
- The app itself makes no AI calls.
