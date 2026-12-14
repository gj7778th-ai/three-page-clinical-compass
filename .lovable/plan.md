# Finish the full-text sheet run (about 2,350 presentation sheets)

## Where things stand
- On 13 Dec the run that writes the new template details and the "Detailed questions for this presentation" history table started for every sheet.
- It stopped early because writing credit ran out. Its unfinished output was kept in temporary space, which has since been wiped, so nothing from it was added.
- Today only the 10 pilot sheets (chest pain, headache, back pain, sore throat, carpal tunnel, Centrelink, workers compensation and others) have the new content. 2,354 sheets still need it.

## What I will do
1. Check the writing credit before starting, so the run doesn't stop straight away again.
2. Run the writing in batches of about 100 sheets instead of one long run. After each batch finishes, add its sheets to the app at once, so finished work can't be lost again.
3. Keep every sheet's existing layout and words. Only the new parts are added: the detailed history questions (10–16 per topic, each with why you ask it), and the fold-out "Consultation detail" box (Template A clinical, B paperwork/advice, C mixed).
4. Every sheet must pass the existing checks before it's added. Clinical sheets need at least 4 differential rows and red safety-net advice. Paperwork sheets need their issue table. A sheet that fails is held back and listed.
5. Put the chapters you chose as priority first, then the rest in catalogue order.
6. After each batch, open a clinical sheet and a paperwork sheet from it in the browser to confirm the new parts show.
7. If credit runs out, add everything finished, save the run's progress in the to-do list, and tell you how many sheets are left. The next run carries on from there.

## What this does not include
- The Step 11 five-group decision matrix is a separate job. It also needs writing credit and runs after this one.
- No P numbers or sheet links change.

## Technical details
- scripts/template-rewrite.mjs: replace the `template?.historyQuestions` truthiness skip with a shared `isComplete(template)` check (non-empty historyQuestions plus the same per-template rules as checkTemplate), used both for skipping and before writing (fixes codebase gotcha 1).
- Batches: `TPL_OUT=/tmp/tpl/<batch>` background runs of ~100 ids from the --all worklist (priority.json first). After each end notice, a merge step writes the `template` key into src/data/pres/<id>.json (add-only, other bytes untouched), records `template` in aiDrafted, and commits.
- Exit code 3 (payment required): merge finished files, write the remaining count to roadmap.md, stop.
- Before starting: credits--get_credit_balance; once 2 batches are done, estimate the cost per sheet and report the projected total.
