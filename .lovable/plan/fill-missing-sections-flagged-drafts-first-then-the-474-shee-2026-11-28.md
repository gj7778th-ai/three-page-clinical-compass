# Fill missing sections: flagged drafts first, then the 474 sheets

Confirmed now: 51 drafts flagged "needs edit" (47 P-number mismatches, 4 title mismatches) and 474 converted sheets still holding "To be completed" sections. 2 sheets already filled and loaded.

## Order of work
1. **51 flagged drafts** — fix the mismatch first: the catalogue number decides which sheet the draft belongs to (e.g. a heading saying P1885 on catalogue P1894). If the draft's content clearly fits a different catalogue item that has no sheet, file it there instead; if it duplicates an existing sheet, set it aside. The mismatch is noted on the sheet. Then convert it to the sheet layout and fill its missing sections.
2. **474 converted sheets** — batches of about 20, chapter by chapter, so related topics stay consistent.
3. After that: the 3 write-in KFPs (add pick-list options) and the opioid-request CCE (add candidate tasks).

## How each sheet is filled
- AI writes only the sections marked "To be completed"; the recovered draft's wording stays untouched.
- Content follows the saved rules: SOCRATES → discriminating questions → systems review; history first if stable, ABCDE first if unstable; every differential cause; every medicine class by generic name with child/pregnancy/IV doses; all synonyms and eponyms; GP domains; time-bound safety-netting; Australian references at the bottom. Mental health, ethical and administrative topics use MSE, risk, capacity and statutory frameworks instead.
- Every AI-written section is recorded and the sheet shows "AI-drafted, unreviewed — check before clinical use".
- Each batch that passes the checks loads into the atlas automatically (your approval of 28 Nov) and counts in coverage.

## Scale
About 27 batches across many turns; each uses credits. Progress is kept in the roadmap so work resumes where it stopped.

## Technical details
- Converter gains an override list (`converted/overrides.json`: draft → catalogue n) so flagged drafts convert with exclusive create; `report.json` regenerated.
- Fills saved as `drafts/chat-extracts/ai-fills/batch-NN.json`, applied with `scripts/apply-ai-fill.mjs` (replaces only marker fields, records `aiDrafted[]`), then `review-queue.mjs` approve + load.
- Per batch: no marker left, importer checks pass, P identifiers unchanged, one sheet opened in the browser to confirm the notice.
