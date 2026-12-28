# Plan: save the new references, add the remote-clinic fracture section, and open Part 1 with the Shuttlecock article

## What I confirmed just now
- Your uploads are all readable here: CARPA Standard Treatment Manual 8th edition, the South African Primary Healthcare Standard Treatment Guidelines and Essential Medicines List (updated 21 December 2026), Adult Primary Care guide v4.2 and its Summary of Changes, the South African Family Practice Manual, the Procedure Index, and the new Shuttlecock picture.
- The Clinical Nurse Practitioner's Manual upload is only a small download ticket, not the book. It cannot be used until a PDF or EPUB copy is uploaded.
- The Emergency Orthopaedic Care guide exists and already cites the remote Clinical Procedures Manual for plaster slabs. It has no CARPA Standard Treatment Manual fracture or pain section yet.
- Part 1 in Book currently opens with "The Art of Consultation in Medicine". The Shuttlecock article is not in the app.
- A change record for the shingles Step 11 batch (sheet 845, eye shingles and Coxsackievirus rows) is already saved, and medication reference batches for loperamide and two macrolides are recorded.

## Step 1 — Save the references
- Add each resource to the reference register with title, issuing body, edition, date, page count, licence and what it may be used for.
- Keep the large PDFs out of the app itself; the register points to your uploaded copies and official web addresses. No duplicate paid storage.
- Label the South African resources as South African guidance: used for comparison and teaching only, never moved into Australian prescribing, screening or referral advice.
- Save the Procedure Index as a reference list only. Part 4 stays on hold; no new procedure sheets.
- Note the Clinical Nurse Practitioner's Manual as "not received".

## Step 2 — Remote-clinic fracture and acute pain section
- Add a clearly labelled "Remote clinic guidance — CARPA Standard Treatment Manual, 8th edition (2022)" section to the Emergency Orthopaedic Care guide, after the existing content, with nothing existing removed or shortened.
- Content, in my own words with page citations: limb fracture red flags and checks, open fractures, pelvic, rib and skull injuries, splinting and transfer, and acute pain management steps.
- Doses appear only as printed in the manual, with page numbers. The ciprofloxacin difference between page 108 and page 504 is shown as a flagged discrepancy, not resolved by guesswork.
- The manual's licence is non-commercial: no pictures or long passages copied, link and citation only.
- Add "See also" links from the matching emergency sheets (limb fracture, open fracture, pelvic, rib and skull trauma) to this section.

## Step 3 — Shuttlecock Approach article at the start of Part 1
- New opening chapter placed above "The Art of Consultation in Medicine", with your uploaded picture unchanged at the top.
- Text follows your pasted document in full: the symptom as the ball; five feathers (Common, Uncommon, Rare, Not to be missed, Masquerades); the strands on each feather; the seven sections; the five stages; the headache worked example; the teaching motto.
- Not-to-be-missed and Masquerades each get their own section, as you asked.
- Your pasted text stops mid-sentence at "similarly for physical exa…". I will end there and mark the gap rather than invent the rest.
- Section headings use green, blue, purple, crimson and rust (no yellow in the text; your picture stays as drawn).
- Previous/Next navigation and the guide list updated so it works on desktop and phone. Existing chapter and sheet numbers are unchanged.

## Step 4 — Step 11 and Medication Reference (continuing)
- First verify the saved shingles batch against the sheet as readers see it, and that both famciclovir regimens and the February 2024 protocol date are flagged.
- Then the next small source-checked batch, not-to-be-missed rows first, each row filled separately with source and date, "no medicine indicated" stated where true, and anything uncertain flagged for review.
- Medication Reference: continue staged enrichment in small drug-class batches with dated PBS checks.
- Report exact rows and fields changed and the remaining counts after each batch.

## Checks before I report
- Build check and the existing tests, plus new tests for the Part 1 opening order.
- Open the new article, the orthopaedic guide and sheet 845 on desktop and phone sizes.
- Confirm no original heading or table was lost from the orthopaedic guide (before/after heading checklist).
- Owner and editor permissions untouched. Nothing published.

## Possible blocker
- Earlier batches stopped when credits ran out. Steps 1–3 do not need the AI writer; if credits stop Step 4, I will report that and not retry.

## Technical details
- Register: new docs/audits/reference-register-uploads-20261228.md; South African procedure index under drafts/book-extracts.
- Orthopaedic guide: appended section in public/chat-guides/emergency-orthopaedic-care.html via its build path; emergency "See also" links through src/lib/emergencies.ts.
- Shuttlecock: public/chat-guides/shuttlecock-approach.html, entry in src/lib/chatGuides.ts, opening link in src/routes/book.tsx above art-of-consultation; picture stored as a CDN asset pointer.
- Step 11: append-only batch JSON plus dry-run-default writer, as in batch 1; audit JSON per batch in docs/audits.
- No schema change, no runtime AI.
