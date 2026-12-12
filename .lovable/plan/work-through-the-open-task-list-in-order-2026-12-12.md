# Work through the open task list, in order

The open items on the task list, done one after another. Items needing something only you can supply (card payment test, mailbox, real app addresses, eye-photo decision) stay parked and are listed at the end.

## Order
0. **History-taking guide (your latest upload)** — the whole "Clinical history-taking beyond SOCRATES" document becomes a full reading guide, laid out like the genetics chapter guides: every section, table and mnemonic (SOCRATES and where it fits, OBJECT, VISION, RASHES, LUMPS, BLEEDS, TiTrATE, MENTAL, FAMILY and the rest, the presentation-by-presentation question tables). Your typed request at the top is left out; nothing else is shortened. Linked from the history-taking chapter and from the opening block on every presentation history page.
1. **Exam question quality** — finish the stem-length and option-count repairs (396 short + 970 long MCQ stems, 126 short + 24 long EMQ stems, 2 EMQ option gaps, 5 KFP ladder gaps); repair the 455 held-back MCQ drafts; load the 283 lengthened MCQ scenarios and retry the 12 failures. Every keyed answer re-checked; IDs unchanged.
2. **Right/wrong notes** — finish short notes for the repaired questions (24 MCQ, 745 KFP, 267 EMQ sets), then re-import.
3. **StAMPS and short scenarios** — rural opening, 3 clear questions; expand remaining short CCE/OSCE/MCQ scenarios to 3–6 lines (KFP already done).
4. **Picture controls** — owner/editor Upload/Replace on every plate and atlas picture, owner spaces in every empty picture space and sheet section; check Save, Delete and Restore on captions and review notes.
5. **Rash plates** — copy Atlas rash plates (incl. viral rashes) onto the "I have a rash" sheets.
6. **Patient leaflets** — write the remaining planned topics (420 → ~530) with the new country-neutral wording.
7. **AMC** — AMC topic comparison and new presentations; first 200 AMC clinical stations.
8. **Exam-specific banks** — special bank per exam (PLAB 2, NAC, NZREX, MRCGP, MRCGP Int, FRACGP, FACRRM, FRNZCGP, CCFP, AMC); exam choice changes priority only, never what a subscriber can open.
9. **Owner discounts and free codes** — 10%–80% owner discounts on the current payment path; end-to-end check of creating and redeeming a free code and "Free access" on My account.
10. **Source checks** — finish remaining MCPS, CHECK and Faridah batches (missing chunks only); genetics word-difference check; attach matched genetics/Brisbane PHN pictures with credit.
11. **Tick-only display** on Everyday Non-Clinical sheets — try again to reproduce; fix if found.

## Parked (need you)
- Stripe test purchase, invoice email, contact mailbox and live-domain sign-in.
- Course apps' own subscription checks and the two Base44 course addresses.
- Six eye-sign photos privacy decision.

## Technical details
- Guide 0: static HTML in public/chat-guides/history-beyond-socrates.html built from the upload by a small deterministic script (first line = owner prompt dropped; tables rebuilt from the cell-per-line layout), listed in src/lib/chatGuides.ts, shown at /guide/history-beyond-socrates; word-count check that 100% of the remaining text is present.
- Exam work uses the existing generate-exam-items.mjs modes (--lengthen, --pad, notes) and import-exam-studio.py with /tmp/pool; build-time only, zero runtime AI, quality gates kept; long runs in background batches.
- Leaflets through leaflets.json and build-patient-leaflets.mjs.
- Discounts through the existing Stripe coupon path in payments.functions.ts; tests beside existing ones.
- roadmap.md ticked as each item finishes; commit after each.
