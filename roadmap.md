# Open tasks (newest first)

## 2 Jan 2027 — all requested fixes since 31 Dec (approved plan)
- [x] Compact medicine tables on previous-style and mixed layouts; patient-worded openings only; mnemonic-first history, repeats kept in a closed list; routine mental health Step 1A.
- [x] Corrected 73 false plate links; Posters 9 and 11 in Pathology.
- [x] 26 teleconsultations: 4 clinical, 1 examination-only, 1 MHTP preparation, 1 mixed, 19 non-clinical articles; all 190 amendments loaded.
- [x] Read all 2388 Part 1 topics: 25 supported medicine-cell fills on 15 sheets; 1334 topic-specific paragraphs on 303 Type B/C sheets.
- [x] Added 3374 captions on 29 guides; no blank labels on the four flagged guides. 2579 pictures lack a reliable specific name and retain section-only labels and editor tools.
- [x] Desktop/phone checks passed for PDF cells, articles and captioned guides; 3 Python caption tests pass and publishing reruns the caption pass.
- [x] Read complete uploaded Murtagh (8th, 2022), AMH (2000) and Oxford GP (4th, 2014); current 14 May 2026 Australian PI plus textbook/AJGP corroboration added as product notes to four capsule entries.
- [x] 81 affected app tests, 3 caption tests and 8 owner-source preservation tests pass; desktop/phone checks pass for additions, captions and four-note dose source flow; clean build; saved in Git (not published).
- [ ] Broad prescribing verification: older uploaded editions are references, not current dose authority; medicines without a source indication remain held for clinician review.
- [ ] 2579 picture names remain section-only because no reliable individual name is supplied; two representative older images did not finish loading here (audit).
- [x] Owner 14:24 UTC: the five full-suite failures (plus a sixth, the picture-link check path) were out-of-date checks, now corrected; complete suite 160 files / 1,054 tests pass. For owner review, unchanged: C571 hydroxychloroquine dose has no named source; 15 later dermatology monograph titles differ from the catalogue wording.
- [ ] Owner 14:19 UTC: caption and label form for owner/editors on every picture; add the Queensland Primary Clinical Care Manual to the dose sources (upload not yet located).
- [x] Owner 13:56 UTC: matching check unit read, AJGP and Oxford included in source audit; Australian PI used for four dose notes.
- [x] Owner 13:50 UTC: Murtagh 8th edition (2022) read and cited for the matching treatment context.
- [x] Owner 13:46 UTC: AMH located and read; it is the 2000 edition and not used alone as current dose authority.


## 1 Jan 2027 — Steps 11 and 13 column changes (plan approved 00:14 UTC)
- [x] Step 11: five columns; pathophysiology text under Condition (latest owner change), medicines/doses/safety inside Initial management.
- [x] Step 13: contraindications, side effects, interactions and monitoring stacked under the dose (3 columns instead of 7), small type, colour-coded labels.
- [x] Mechanism lines: 15 hand-written for chest pain; 7,318 rows on 1,556 sheets filled from 575 whole-name condition matches (audit docs/audits/step11-pathophysiology-20270101.json).
- [x] Latest owner change supersedes bulk mechanism writing: show available lines only, under Condition. Condition-sourced lines are not independently source-checked.
- [x] masterRollout source-byte test now follows the documented later-write chain and passes.

## 31 Dec 2026 — re-uploaded Part 1 gap filling and assignment (owner 11:26 UTC)
- [x] Owner 12:14: catalogue-led reading refinement on all three signs chapters: 217 physical, 55 radiology and 56 pathology names link to exact existing rows; repeated headings grouped once. Original words, tables, pictures and captions preserved. Broader new clinical/sign material remains in the source-checking task below.
- [x] Owner 12:20: EBM study navigation through all 66 original sections, definitions, indications, question book and glossary. Full-chapter/formula preservation tests pass. Tonight's 38 recorded owner messages reviewed and instruction checklist saved in docs/audits/evening-owner-instructions-20261231.md. This is a reading update, not a new clinical evidence audit.
- [x] Final signs/EBM verification: 2 navigation/preservation tests, 7 existing EBM Python tests and 13 signs/EBM Vitest tests passed; exact-row links and EBM shortcuts exercised on desktop (1280×1800) and phone (390×844), no horizontal page overflow. Navigation-only browser run excluded unchanged image downloads. Build OK; nothing published.
- [x] Owner 12:05: cleaned telehealth handbooks inspected (146-page edition duplicated three times, 128-page complete edition; short volume 80 pages); all 26 revised teleconsultations matched through the upload catalogue index. Source-checked professional-practice panels added using Medical Board guidelines pp.2–4; original sheets untouched. Audit: teleconsultation-revisions-20261231.json.
- [ ] Teleconsultation clinical/regulatory changes: MBS eligibility, 80/20 and 30/20 thresholds, exemptions, bulk-billing dates, controlled medicines and specialty-specific examination amendments require their own current authoritative sources; not applied from the outside drafts.
- [x] Matched Q1–Q6 summaries: 1,673 assigned by persisted P/catalogue identifiers, with current emergency actions and safety-netting retained and each extracted finding/dose labelled by its condition/test; 704 held for insufficient supported three-part content; 11 missing sheets recorded. Audit: presentation-summary-assignment-20261231.json.
- [x] Filled 44 empty side-effect/caution cells on 22 upload-matched Step 11 rows across 10 sheets, from each sheet's exact medicine table; no dose or original wording changed. Reversible audit: step11-upload-safety-20261231.json. Not independent clinical verification.
- [x] Reconciled 69 reference archives, Step 11 status/change logs, the 9-page Continue Step 11 discussion, 51-page signs catalogue and 1,187-page reference-book scope. Audit: reuploaded-part1-reference-reconciliation-20261231.json; source-only and unverified material is not counted as clinical completion.
- [x] Desktop/phone checks on sheet 505 show both filled safety cells and opening/closing summaries; P1 redirects to 26 and retains emergency escalation. Held sheet 520 has no partial summary; signed-out chest-pain reader has no owner tools. P1638 redirects to 2616, revision panel opens with source link; phone overflow fixed only for the older teleconsultation layout. Printing selection targets one panel (paper output not tested). 31 Vitest and 6 Python tests pass; build OK. Nothing published.
- [x] Additional uploads 11:36–11:51 inspected: ten Illustrated Signs archives contain the already-imported DOCX; final/revised examination archives are source-snapshot conversions, not independent clinical reviews. Preventive Care, Fitness to Fly and signs content was not replaced.
- [ ] Remaining clinical work: 704 summaries cannot yet form three supported parts; 11 missing presentations need complete sheets; Batch 05/P2304 draft recommendations need individual authoritative-source checking. Signs/image placements and differences in revised examination content need individual matching before application.

## 31 Dec 2026 — requests since 29 Dec 7:30 pm (plan approved 09:02 UTC; Parts 4 and 5 untouched)
- [x] Step 11 build errors fixed (applySupplement return type, typed test rows).
- [x] Independent rows: name-only supplements and treatment entries fill the first same-name row only; audit docs/audits/step11-classified-20261231.json (0 cross-referencing cells; 1 row lost a shared treatment).
- [x] Sheet 3053 cardiac amyloidosis row: discriminator, expected findings, management (docs/audits/step11-source-batch-20261231.json).
- [x] Master Platform Enhancement document saved to docs/ with a differences note.
- [ ] Bulk Step 11 writing and Medication Reference enrichment: waits on AI credits.

## 29 Dec 2026 — captions, added signs, Step 11 completion, AMC cards (plan approved 06:47 UTC; Parts 4 and 5 untouched)
- [ ] Signs chapters: "＋ Add caption" under every uncaptioned picture, filter for uncaptioned pictures, "＋ Add a sign" per section (table sign_additions), pictures via existing spaces.
- [ ] Step 11: fill empty cells incl. masquerade diagnostic detail (no masquerade treatment); add missing differentials (ddxAdded); drafts in /tmp/s11 → drafts/ai-generated/step11; apply, sync, audit docs/audits/step11-fill-20261229.json.
- [ ] AMC physical exam cards (/exam/amc-physical-exam-cards): numbered steps and dot points, no inline run-on lines (owner 06:51 UTC).

## 29 Dec 2026 — signs layout repair, new uploads, statistics explanations (plan approved 06:27 UTC)
- [x] Three signs chapters rebuilt from whole illustrated sections (scripts/rebuild-signs-chapters.py --write): 230 original sections, 1,079 pictures, 598 captions kept; 83 table cells/rows mended, 10 fragments held in marked rows; audit docs/audits/signs-rebuild-20261229.json. Replaces the picture-only versions pushed from outside on 29 Dec (a15a48ed, 14264c93, 6cdeb64c).
- [x] Three owner uploads (Clinical and Physical Signs, Illustrated Signs 2, Paediatric Signs) included in full with pictures.
- [x] Medical Statistics: "What it is" explanations for 24 measures, 13 hypothesis-testing terms, 26 tests (scripts/add-stats-definitions.py), above the indications.
- [x] 30 sheets P27–P52, P63, P64, P67, P68: byte-identical to the originals (3f7f8d94) after the outside revert 1fadd3fb; no original cell lost; the 1,906 added cells kept on 28 Dec are no longer present — not put back, awaiting the owner.
- [x] Desktop/phone checks on the three chapters, Master Catalogue and Medical Statistics; radiology phone overflow fixed. Nothing published.
- [ ] Part 4 and Part 5 checks still failing (4 tests) — left by owner instruction.
- [ ] Step 11 drafts in /tmp/s11 were lost with the temporary folder; the drafting run must be restarted (needs credits).


## 28 Dec 2026 — foreword cleanup
- [x] Replace broken opening with approved three-paragraph introduction; remove exact imported search/chat debris; preserve ten sections and relocate substantive opening prose.
- [x] Regeneration/source-preservation check passes; Foreword page and home tab checked at 1280/474 px, ten contents links work, no overflow or page errors; no publishing.

## 28 Dec 2026 — broader prescribing sources
- [x] Permit authoritative British doses; AMH inclusion is not required. Preserve country labels and separate Australian PBS verification.
- [x] Sheet 845 / P487: one exact Step 11 row receives 5 medicine-detail fields plus dated provenance; 38 targeted tests pass, original bytes and Step 13 doses preserved, desktop/mobile checks pass. Audit: uk-shingles-batch-20261228.json.
- [ ] Wider Step 11 / Step 13 / Medication Reference completion remains source-specific work; no broad application authorised by this clarification.


## 28 Dec 2026 — repair outside edits, fix checks, Steps 11 and 13 (plan approved 11:58 UTC)
- [x] Restore 432 overwritten cells on P27–P52 etc.; audit file; gate added cells; relabel comparator sources; P42 brand; standard layout; rebuild reader copies.
- [x] Fix the failing Part 1–3 checks at their cause (owner 12:06–12:08 UTC: build Parts 1, 2, 3 only; Part 4 and Part 5 checks left open).
- [x] Step 13: show dose, class, contraindications, PBS; list Step 11 medicines.
- [ ] Step 11: gap audit refreshed (docs/audits/step11-classified-20261228.json); drafts being written to /tmp/s11 — apply with `bun scripts/fill-step11.ts --apply /tmp/s11 --write`, then syncSheetAssets.
- [x] Rename the EBM / medical statistics chapter to "Evidence-Based Medicine and Medical Statistics" (owner 12:03 UTC).
- [x] Guard check for sheet layout / overwritten cells.

## 28 Dec 2026 — Step 11 fill and sign pictures without context (owner 02:54–02:59 UTC)
- [ ] Fill empty Step 11 cells on Part 1 sheets (scripts/fill-step11.ts: draft → gate → append-only apply; audit docs/audits/step11-fill-20261228.json).
- [ ] Medication Reference: enrich medicines used by Part 1 sheets first.
- [x] Signs pages: 217 same-name pictures and 294 uncaptioned pictures listed at the end of the three signs pages; Caption button added to the picture tools beside Hide and Delete.

## 28 Dec 2026 — signs captions, statistics indications, Part 1 opening (owner 02:26–02:44 UTC)
- [x] Shuttlecock Approach article and picture open Part 1 above The Art of Consultation; existing guide numbers unchanged.
- [x] Emergency Orthopaedic Care guide: section 11 remote-clinic fracture and acute pain guidance (CARPA 8th edition), linked from EMG-046, 131, 132, 191.
- [x] Uploaded references registered (docs/audits/reference-register-uploads-20261228.md).
- [x] Sheet 845 shingles batch now shows on the reader page (reader copy refreshed); its test type errors fixed.
- [x] Signs volume pages: 403 pictures bound to the caption below them (names were one step out); 23 grouped pictures labelled by section.
- [x] Radiology interpretation: 10 pictures bound to their own caption; 271 grouped pictures labelled "section — picture n of m" because the uploaded text holds no individual caption.
- [x] Classified signs pages: 41 owner pictures attached by exact name plus context.
- [x] Medical Statistics: indications for each ratio, hypothesis testing and statistical test added.
- [ ] Individual names for the 271 grouped radiology pictures and 23 grouped pathology pictures: needs a by-eye pass (many carry burned-in labels) or the owner's caption list.
- [ ] Review by eye the 242 same-name sign pictures withheld by the strict matcher before attaching more.
- [ ] Next source-checked Step 11 batch and Medication Reference batch (not started this session).

## 28 Dec 2026 — Medication Reference continuation (cefalexin)
- [x] Enrich cefalexin as a source-linked development draft using Australian APO-Cephalexin, Cephalex and other formulation-specific product information; include adult/paediatric product-information dose examples, renal cautions, allergy warnings, interactions and adverse effects.
- [x] Keep dose examples indication-specific and product-information-labelled; exact renal dose bands and PBS status remain explicitly unverified.
- [x] Synchronise offline reference seed and add source/dose caveat test.
- [ ] Medication Reference now contains 2,783 index-only records and 8 source-linked drafts. Run tests/build and review clinically; PBS and renal dosing require separate verification.

## 28 Dec 2026 — Medication Reference continuation (amoxicillin)
- [x] Enrich amoxicillin as a source-linked development draft using current Amoxil CMI/PI and Australian generic product-information sources; add adult and paediatric PI dosing examples, contraindications, interactions, adverse effects, monitoring and pregnancy/lactation notes.
- [x] Keep adult/child doses explicitly labelled as product-information examples, not universal empiric regimens; retain neonatal and renal-dose limitations. PBS status explicitly remains **not checked**.
- [x] Synchronise the offline prescribing seed and add provenance/dosing-caveat tests.
- [ ] Medication Reference now contains 2,784 index-only records and 7 source-linked drafts. Run tests/build and review the batch clinically; continue remaining medicines only with product-specific sources.

## 28 Dec 2026 — Medication Reference continuation
- [x] Enrich aciclovir as a source-linked draft using current Australian tablet product information and the Victorian shingles protocol; add oral adult indications, exact oral renal adjustments, interactions, pregnancy/lactation precautions and serious adverse effects.
- [x] Keep paediatric oral dosing unfilled because the cited product information does not establish safety/effectiveness in children; PBS status remains explicitly **not checked**, not labelled as non-listed.
- [x] Synchronise the offline prescribing seed and add a provenance/renal-safety test.
- [ ] Medication Reference now contains 2,785 index-only records and 6 source-linked drafts. All remain development records; no complete clinician/pharmacist review has been claimed. Aciclovir PBS status and remaining index-only records still need source-specific verification.

## 28 Dec 2026 — Part 1 Step 11 and Medication Reference
- [x] Step 11 sheet 845: add sourced Herpes Zoster Ophthalmicus red-flag row and Coxsackievirus row explicitly labelled as an alias of Hand, Foot and Mouth Disease; preserve both identities and existing rows.
- [x] Add structured treatment details for both conditions; retain the whole sheet as **AI-drafted, unreviewed**. No unsupported numeric paediatric analgesic dose or famciclovir dose added.
- [x] Add explicit alias display and map structured monitoring notes into Step 11 treatment details.
- [x] Medication Reference: enrich valaciclovir as a source-linked development draft; add adult indication-specific dosing, safety, interactions, monitoring, pregnancy/paediatric caveats and a dated PBS snapshot. Synchronise the offline reference seed.
- [x] Add structural tests for the Step 11 batch and a prescribing-reference provenance test.
- [ ] Run Vitest/Python test suites and app build; GitHub Actions returned no workflow runs for the commits and Lovable workspace credits are currently exhausted, so visual preview/build validation remains open.
- [ ] Continue remaining Step 11 columns by chapter and complete the Medication Reference in source-checked batches. Medication Reference now contains 2,786 index-only records and 5 source-linked drafts; none are certified as a complete clinician-reviewed monograph. Valaciclovir renal dose bands remain untranscribed from the embedded product-information table; PBS criteria must be rechecked against the live official schedule.

## 27 Dec 2026 — approved 22:49 UTC
- [x] Supplied sea-green emblem at 12 mm on front page, shared header, Atlas and Book; matching browser icon; checked at 1280 and 474 px.
- [x] Column-by-column packaged MasterSheet audit: 1,690 sheets / 37,933 pre-consolidation rows, excluding masquerades; no saved presentation bodies in current Cloud query. Audit distinguishes missing medication/dose/safety cells from management-only coverage.
- [x] First source-checked batch: 8 append-only entries across catalogue 93, 1828, 1999, 2015, 2045; viral gastroenteritis and paediatric post-infectious lactose intolerance; original bytes preserved. Empty legacy option placeholders no longer obscure supplied regimens, original notes kept. Desktop/phone checks passed.
- [ ] Full remaining Step 11 clinical completion: 37,925 rows have one or more coverage flags before consolidation; this includes combined legacy regimens without a separate drug field, not proof of absent treatment. Each requires exact-context source review; the limited batch is not full verification.
- [x] Medication Reference first batch: loperamide and loperamide hydrochloride records receive source-linked Australian dosing, allergy, safety, special-population precautions and PBS snapshot; offline copy exactly synchronised, tests and desktop/phone detail checks passed. Full PBS clinical eligibility wording not retrieved.
- [ ] Remaining Medication Reference: 2,787 index-only records and four source-linked drafts, none certified as a complete reviewed monograph; source-specific verification and remaining PBS criteria still open.
- [x] P280 retained in Musculoskeletal; P318 moved to Sports Medicine through exact catalogue 1168 placement; P-prefixed routes and chapter links checked at both widths.

## 27 Dec 2026 — owner 22:21 UTC
- [x] Add the 22:34 history notation upload to matching history, obstetric, gynaecology and correspondence chapters; expand acronyms and correct inconsistent examples.
- [x] Remove the additional fourth Step 2 opening question; keep exactly three short opening questions and focused history.
- [x] Separate picture Delete from reversible Hide; clear the owner’s slot for a new upload.
- [x] Reorganise uploaded signs into three groups with 280 source entries and 24 intact Word tables; move exam guides to Exam Studio; apply five drug-reference colours. Individual picture matching and clinical source verification remain open.
- [x] Six medication-emergency uploads included in full as supplementary guides, linked from Emergencies; five knee posters, CNS Plate II and statistics poster attached to exact matching pages.
- [ ] Rare ECG patterns: individually verify the uploaded list and provide accurate lead-specific traces; no generic fallback or unverified diagnostic thresholds.
- [ ] Part 1 management gaps: source-specific verification remains incomplete; previous /tmp/mgmt drafts are unavailable in this session.
- [ ] Patient leaflets: four named topics need source-checked original leaflets; remaining 15 topics and requested mental-health/women’s-health changes are not specified.
- [ ] P280/P318 placement confirmed: Musculoskeletal / Sports Medicine respectively; apply and verify without renumbering.
- [ ] Signs/images: exact caption matching, Skin_signs composite and 22-image archive placement, and inaccessible OneDrive material remain unverified.
- [x] Read all 37 requests from the past 24 hours; per-request status in docs/audits/24-hour-orders-20261227.json. Remaining source-dependent work is listed below, not marked complete.
- [x] Complete and verify all 31 AMC short examination cards with numbered how-to procedures, preserving existing clinical notes.


## 27 Dec 2026 — owner 07:29 UTC
- [x] Read all 81 requests from 25–27 Dec; findings and unfinished work recorded in docs/audits/three-day-request-audit-20261227.json. Reading the requests does not complete their clinical content.
- [x] Fix hidden/inactive picture and empty-slot controls; desktop/phone Add-picture checks passed on the seven reported pages; real hidden plate and original Atlas tools checked. Empty guide slots now recover after a chapter redraw. Signed-out tools absent in tested guides and care plans.
- [ ] Clinical completion is still blocked on source-specific verification: missing management, unmatched signs and paediatric pictures, blue-dot crop, foetal-monitoring and remaining document audits. No speculative treatment or unlicensed picture added.
- [ ] Earlier EBM main-chapter preservation tests still fail (five failures, known from the pre-existing chapter rewrite); new four uploaded EBM parts and DSP parts pass their own tests. The old main chapter was not replaced to make the tests pass.


## 27 Dec 2026 — Part 1 merged diagnosis and management
- [x] Final owner priority 07:37 UTC: merged Step 11/12 nine-column table complete; full preservation test passed across 1,688 eligible sheets.
- [x] Combine Step 12 columns into Step 11, renumber following steps and retain old section picture identities; chest pain, asthma, diarrhoea and sheet 100 checked at 1280 and 474 px as owner, and chest pain signed out. Full-volume preservation check passed.
- [x] Persisted 16,839 same-sheet matrix actions on 1,605 sheets; every append checked against its original action, original-byte preservation passed. This does not complete missing medication data.
- [ ] Complete remaining condition-specific management and medication details from verified Australian sources. Exact-name inventory: docs/audits/part1-management-20261227.json; structural coverage is not clinical verification. Part 5 and additional masquerade treatments excluded.
- [x] Final Step 2A short opening/closing wording applied in both history layouts; Step 1A unchanged. Four complete uploaded EBM parts embedded with 50 pictures, 20 restored formulas and A–Z term links. Signs audit and older EBM source preservation remain open.

## 26 Dec 2026 — approved plan 13:07 UTC (picture tools everywhere, then queued fixes)
- [x] Owner 26 Dec 13:42 UTC: worked fictional example under every one of the 37 downloadable templates; both teleconsult handbooks shown inside the Teleconsultation chapter; Edit and Delete beside every article in Book, Guides, Pathways, GP Aids, Examination, Emergencies and ECG lists.
- [x] Care-plan and textbook-topic list controls and direct page Edit/Delete added; care-plan editor opened in the browser.
- [x] Four EBM/statistics upload parts incorporated in full, formulas and source fragments retained; tests and desktop/phone checks passed.
- [x] Part 1: one upload = one examination sheet; Edit picture tab on phone; "+ Add picture" on every reading page and MCQ/KFP question; checked on phone and desktop as owner and signed out (station formats in Exam Studio not yet covered).
- [x] Owner 13:11 UTC: Delete and Replace beside Edit and Hide on every picture and picture space.
- [x] Owner 13:12 UTC: 1,079 pictures from the three signs documents placed in three pictured pages plus a Clinical Signs front page (575 of 653 grid pictures captioned by column; 78 grid pictures and the volume pictures sit in page order without a caption of their own). Still open: Radiology_Signs_Images.zip (6 posters), facial/ocular and paediatric sign posters, missing-sign audit pictures.
- [x] Owner 13:22 UTC: add-picture buttons restored in Genetics chapters (dropped after the page reloaded its text; small-heading chapters had none); Medical Statistics showed 94 in the check.
- [x] Owner 13:31 UTC: red arrow points right at Step 1B on phone and desktop, level with the RED box.
- [x] Step 1 arrows (red level with RED box, green down under GREEN box).
- [x] Superseded opening placement: Step 1A unchanged; Step 2A now has the three exact short questions and a closing worries/concerns question, followed by existing detailed history. Tests passed.
- [x] Domains box collapsed by default, arrow-only toggle.
- [x] Owner 13:40 UTC: ISCE → OSCE in visible SOO/SAMP labels; exam domains vce → CCE. Hidden source identifiers retained to preserve all practice cases.
- [x] Remaining AMC topics source label changed to "AMC Clinical"; no topics or IDs changed.
- [ ] Saved uploads: Clinical Signs chapter with pictures, Genetics, EBM, diet links, DSP documents, foetal monitoring clean-up.
- [ ] Treatment entries for every differential and not-to-be-missed condition on 1,876 Type A sheets (masquerades skipped), append-only, by chapter.

## 26 Dec 2026 — educational uploads and foreword
- [ ] Preserve every uploaded text passage and repetition; remove only owner prompts.
- [ ] Blue-dot close-up and uploaded pictures: owner confirmed copyright-free at 02:04 UTC; retain clinical findings and source context.
- [ ] Expand EBM and Medical Statistics with all uploaded term definitions and existing calculations retained.
- [ ] Front-page Foreword tab from the supplied text; retain the numbered sections and reader message.
- [ ] Integrate every unique owner genetics, diet/exercise/rehabilitation document; preserve source text and tables.
- [ ] Clinical signs chapter with uploaded catalogue material, matching pictures and blue dot sign.
- [ ] Filled black rectangle/circle masking; saved masks flattened into pixels; owner tools unchanged.
- [ ] Verify chapter completeness, desktop/phone display and masking.
- [x] Three supplied pictures: owner confirmed copyright-free; original captions still need clinical matching.
- [ ] Add AMC, GMC, Medical Council of Canada, RCGP, RNZCGP and CCFP to foreword, alongside RACGP and ACRRM.


## 24 Dec 2026 — approved plan 08:45 UTC (pathway links and one picture editor)
- [x] Link the 200 clinical pathways to presentation and emergency sheets, both directions, hand-checked.
- [x] One picture editor everywhere: upload, paste, draw, label, erase, crop/rotate, caption, save, hide, delete, Build by Lovable for empty spaces.
- [x] Replace big empty picture boxes with a small "+ Add picture" button; remove leftover empty frames in packaged pages.
- [x] "+ Add pictures" in imaging, pathology, picture atlas groups and physical examination chapters.
- [ ] Diet/exercise/rehab pictures pushed by ChatGPT: re-checked 24 Dec 08:55 UTC — no new push in the code store beyond the 142 already shown in the chapter; waits on the owner pushing or uploading them again. Existing 137-px food photos are unlabelled, so none were copied into the four handbooks.
- [x] Owner 08:45 UTC: no ChatGPT posters or big pictures on presentation sheets; small pictures only.
- [x] Owner 08:55 UTC: breathlessness examination plates removed from presentation sheets (kept in Physical Examination chapter).
- Parts 4 and 5 left as they are (owner 08:42 UTC).

## 24 Dec 2026
- [x] Work injury / review / work stress / bullying layouts; three-stage mixed sheets; adaptive third history question; P845→P773 and modified duties→lifting restrictions merged; progress report and progress certificate kept separate (owner answer).
- [x] Breathlessness sheets: examination-findings plates first; "How to draw a pedigree" section linked from every counselling article.
- [x] Done 24 Dec (four handbook chapters + neurochemistry chapter; overview poster and panels 05/10/13 held back; large diet PDF is a print of the existing chapter, nothing new): GP_Atlas_Nutrition_Rehabilitation_2.pdf + .zip, Clinical_Therapeutic_Diets Volume 1, 2, 2A PDFs, GP_Atlas_Neurochemistry_Chapter_Full_1.zip — compare with the existing diet/exercise chapter, then add what is new (owner to confirm where).
- [ ] Owner uploads 08:19 UTC (no instruction given): Reorganize_Genetics_and_EBM_Chapters.pdf (two copies) — read and apply; cough.jpg, seizure.jpg; Therapeutic_Diets_Physical_Fitness_Mindfulness_Rehabilitation_Exercises_-_GP_Atlas.pdf.
- [ ] Owner 08:20 UTC: integrate all uploads; cough.jpg and seizure.jpg are samples only for condition pages (Part 5), not to be published as content.
- [x] Owner 08:32 UTC: diet chapter small pictures shown at their own size, not enlarged. GitHub pushes are already in; handbooks linked from the chapter.
- [x] EBM formulas and worked calculations added (older EBM wording checks in test_medical_statistics.py fail since the GitHub rewrite of the chapter — not repaired).
- [ ] Still open from earlier lists: genetics chapter reorganisation per Reorganize_Genetics_and_EBM_Chapters.pdf (mostly already pushed from GitHub — verify duplicates); interview/questionnaire assessment layout; Step 2B; picture moves and eye bars; one home per article; History Taking chapter changes; longer question stories; six new cardiovascular ECG blocks need a source check.

## Current navigation and History request — 21 Dec 08:58–09:03 UTC
- [x] Restore History Taking (/p/1957) to chapter-style reading with the new banner; preserve all existing content and numbering.
- [x] Standardise Previous/Next, Back to chapter and Back to Book on GP Atlas reader families and page returns on indexes/Exam Studio.
- [x] Add a CCFP tab alongside other practice tabs in the main exam bank, retaining SOO/SAMP content.
- [x] Desktop/phone checks and 33 focused tests passed; canonical Book destination review finding fixed. Audit: docs/audits/reading-navigation-history-ccfp-20261221.md. No publishing.

## Approved scope — 21 Dec 07:36 UTC
- [ ] Fix presentation identifiers, mixed routing and collapsible Red/Green; move Amber to safety-netting.
- [ ] Owner 07:53 UTC: audit all presentations for incomplete content and incorrect identifiers; repair source-supported structural defects and list clinical gaps.
- [ ] Owner 07:54 UTC: verify chapter/article Hide controls and expose reversible picture Hide/Show without removing editing tools.
- [ ] Verify committed diet/exercise chapter on desktop and phone without abridging it.
- [ ] Move functional-medicine pictures to their own chapter, retaining tools and assets.
- [ ] Exam resource tabs, cascading prompts, main CCFP bank integration and disabled future evaluator contract.
- [ ] Owner 07:47 UTC: add more source-based CCFP practice cases after the exam integration checks; no paid AI.
- [ ] Focused checks, audit and history commit; stop after exams, no publishing.
- [x] Owner 18 Dec: add 2–3 prompts plus patient/examiner scenarios and health summaries to applicable CCE, OSCE, StAMPS, SOO and CBD; keep unavailable authored material explicit.
- [x] PRIORITY (18 Dec): 203 original EMQs use complete counterparts; station/CBD and mock case tabs + three practice cues verified; original sources and saved answers preserved.
- [x] Owner 18 Dec clarification: StAMPS questions are also a source for SAMP-style written practice; retain original StAMPS stations.
- [x] Owner 18 Dec: StAMPS practice must retain StAMPS source scenarios and its three-question structure.
- [x] Owner 18 Dec: use CCE and OSCE source scenarios for SOO-style practice and KFP for SAMP-style practice.
- [x] PRIORITY (18 Dec): 50 CCFP study adaptations at /exam-studio/ccfp: 11 SOO (8 CCE, 3 OSCE), 39 SAMP (38 KFP, 1 StAMPS); no paid model calls; 51 tests and desktop/mobile checks passed.
- [ ] Exam/CCFP source gaps: 11 EMQ sets need authored cases; KFP-00026 key mismatch held; all CCFP adaptations require individual Canadian clinical review. See docs/audits/exam-ccfp-20261218.md.
- Condition expansion and unrelated presentation work are held while exam/CCFP changes take priority.
- [x] Emergency chapter: audited all 213 sheets; 0 structural defects; fixed 41 review records with provenance retained, current correction guards and saved-edit display. Emergency tests and desktop/mobile checks passed (18 Dec).
- [ ] Emergency clinical verification: pattern flags on 211 sheets (undated/unlinked references, dose/transfer queries) need individual source/clinician review; not treated as confirmed errors. No invented doses.
- [x] Correct shared full-condition/test matching, opening-condition cells, history grouping and sensory-index associations; all 2,377 packaged sources structurally scanned (18 Dec).
- [ ] Individual clinical table/history review remains: original authored errors cannot be inferred safely from names; see docs/audits/table-history-flags-20261218.json. Requires clinician/source verification, not blanket regeneration.
- [x] Shared clinical Steps 5–9 wired; 2,032 structurally covered, original source JSON unchanged; tested on desktop/mobile (18 Dec).
- [x] CCFP: 12 paired-problem study drills appended to the existing guide, three consultation prompts and bounded written practice; desktop/mobile checked. These are not full SOO/SAMP stations (18 Dec).
- [ ] Chest pain only: preserve original sections, refine history/examination, compact live layout, verify and commit (18 Dec).
- [ ] Correct adaptive history substring routing (Digestive/STI, Bites & Stings/STI, high-pitched/itch) and verify representative sheets — owner 16 Dec 2026.
- Book-topic run: timed out; accepted drafts loaded (MCQ 8,116, +97; other formats unchanged). Resume isolated at /tmp/book-resume; merge new drafts and checkpoint entries after completion. MCCQE excluded from this runner while its dedicated run remains active to avoid duplicate writing.
- College-topic run: timed out; accepted drafts loaded (MCQ total 8,019, +487 across concurrent runs; other format totals unchanged). Resume isolated at /tmp/college-resume; merge new drafts and checkpoint entries after completion, never overwrite concurrent checkpoint progress.
- Owner 15 Dec: lengthen one-line MCQ/EMQ scenarios (not sign/result-only stems) — background run, merge /tmp/unitlen/out.json into public/exam/lengthened.json.
- Owner 15 Dec: duplicate scenario descriptions across stations/items — hide same-format copies.
- Owner 15 Dec: review all pathway chapters for inaccuracies and step numbering.
- Accuracy figures still unverified: psoas sign and McBurney point (Wagner 1996 abstract gives no figures; pallor and Murphy done)
- Exam answer explanations: waiting on workspace credit
- Live payments: waiting on the owner connecting a live Stripe account
- Subscription tiers: owner said leave the current two plans for now (13 Dec); four-tier version on hold
- Owner 14 Dec: colour-coded differentials box (common / rare / very rare / not-to-miss / masquerades) with features, tests, treatment; full medicine details as earlier sheets.
- Owner 14 Dec: rewrite short CCE/OSCE case narratives and attach real exam material (needs AI credit).
- Template rewrite (add-only): run5 added 454 validated updates; run6 added 12 more; resumed run7 added 8 (original fields preserved, served bytes match, 11 tests passed). Remaining 22: 21 generation errors and 1 held for too few differential rows. Increased output allowance did not resolve the errors; do not repeat the same retry approach. Completed sheets must not be rewritten.
- History: add detailed topic-specific history questions (with why) into the history section of each sheet (owner 13 Dec 2026).
- KFP: put the full-length cases into the KFP practice bank so no case shows a one-line stem (owner 13 Dec 2026).
- [ ] Step 11 Clinical Decision Matrix (5 coloured groups × 5 columns, owner upload 14 Dec) — needs AI writing credit for per-row columns; background sheet run stopped (exit 3).

## Open (14 Dec 2026)
- Done 14 Dec: owner genetics chapter (12 Dec upload) in full at /guide/genetics-gp-chapter, tables rebuilt, every word kept; consultation/Step 11 uploads kept word for word in docs/.
- Done 14 Dec: imaging pathways guide, bulk picture uploader on /owner, sheet picture spaces limited to Examination/Investigations + owner plate, 13 open-licence dislocation X-rays.
- Build new presentations (owner 14 Dec) — needs AI writing credit for new sheets.
- Still open: eye signs 045–049 (no pictures supplied), college topic gap questions.
- Pull open-licence (public domain / CC-BY) pictures to illustrate sheets, guides and exam material, with source and licence noted.
- Dislocation pictures (shoulder, knee, hip, ankle) and exam look-alikes from open-licence sources — Wikimedia rate-limited the sandbox on 14 Dec; retry.
- Done 14 Dec: shingles/HZO pictures in atlas + 3 picture MCQs and a KFP; step bands taller/bold; station checklists as bullet points.
- Add eye signs 045–049 to Signs; Candidate/Examiner views for CCE, StAMPS, CBD, PESCI.
- Step colour bands, coloured headings; picture-space consolidation; bulk uploader; college topic gap fill; imaging pathways guide.
- Step 11 matrix, full-text sheet run, exam explanations — need AI writing credit.
- Owner 14 Dec: internal error report on /guide/clinical-picture-atlas — investigate.
- Owner 14 Dec: every page needs a 'Back to chapter' button (not 'Back to Book').
- Owner 14 Dec: real patient photos with visible eyes need black eye bars (Atlas and plates).
- Owner 14 Dec: no more credit-using writing until owner says; recover lost batch-3 sheets at no cost.
- Open-licence pictures for sheets and articles, scaled down to fit (owner 15 Dec)
- Show one sample sheet with an open-licence picture before writing more sheets (owner 15 Dec)
- Step 11 five groups on every clinical sheet (built from existing data, no credit) — done 15 Dec


- OSCE/CCE naming: replace ISCE/VCE wording (done 15 Dec)

- AMC unusual, AMC common, CCFP 105, PLAB, MCCQE, NZREX topics in MCQ/EMQ/KFP/OSCE/CCE (plan 15 Dec)

- Medical statistics chapter (Evidence-Based Medicine) + MCQs/EMQs from the uploaded "Crash Course: Medical Research, Audit and Teaching" PDF (project uploads) — on hold until owner asks

## Source books for exam items (on hold until owner asks; files in project uploads)
Use for MCQs, EMQs and OSCE/CCE case stations — topics and standout facts only, reworded in own words with named patients, no sources shown, no copied stems/options, original stations never replaced, same quality gates.
- Modbury_ED_Clinical_Guidelines_July_2010.pdf
- AMC_Clinical_Exam_Stations_List_387_Practice_Stations-3.pdf
- 478944555-Handbook-of-Multiple-Choice-Questions.pdf
- dokumen.pub_crash-course-medical-research-audit-and-teaching-…-2.pdf
- dokumen.pub_crash-course-1000-sbas-and-emqs-for-medical-finals-2.pdf
- clinical-medicine-3nbsped-9780198812968-0198812965_compress-4.pdf
- oxford-assess-and-progress-clinical-specialties-4nbsped-…_compress_1-3.pdf
- oxford-assess-and-progress-clinical-surgery-9780199696420_compress-3.pdf
- Patient-group variant rows (age, sex, ethnicity, migrant/traveller, occupation/activity) on clinical sheets — writing in background

## Book-based exam items (owner 15 Dec 2026)
- Crash Course SBAs/EMQs, Crash Course research, Oxford Assess (specialties, surgery): new narratives and names, shuffled options, matched to AMC / GMC (PLAB) / MCCQE (nac) topics — in progress
- [x] Owner/editor search for flagged MCQs, EMQs, KFPs (/exam-review)
- [ ] PRIORITY: finish 22 remaining presentation updates and 22 missing presentations (missing-sheet drafts still running at /tmp/presentation-resume). Seven existing drafts fail import validation and remain excluded; the missing-sheet run skips them to avoid repeat charges. Run7's 8 validated updates are merged; save missing-sheet drafts after completion. Exam-writing runs remain paused while presentations take priority.
- 15 Dec: 9 of 22 updated in parts (P1829, P1832, P2039, P2042, P2046, P2057, P2141, P244, P1675). 12 blocked by the writer’s content filter (assault/abuse topics), P2369 held for too few differential rows; owner chose to keep the 12 original (keepOriginal.ts).
- 15 Dec: 12 failed sheets keep original body + new top; failed top falls back to original (SafeTop).

## Exam Studio quality upgrade (owner 15 Dec 2026)
- [x] Batch 1: exam profiles, verified timings, tag-only bank membership, full-item dedup, six-format review flags and 1,846 unique repaired items (+ EMQ-00655 follow-up), with change log and tests.
- [x] Follow-up: 251 unique items improved (207 authored MCQ note sets restored, selection limits aligned to written KFP answers, remaining index wording stripped; four also had first-batch repairs); 2,094 unique items changed across the logged batches. Scratch rebuild preserved all 8,572 shared MCQ keys and choice sets.
- [x] Verified RACGP AKT (150 items/240 minutes) and RCGP AKT (160/160) from official pages; CCE, SCA and StAMPS timing/domain mapping checked on screen as owner. FACRRM MCQ length remains unverified.
- [x] Player now distinguishes CCE discussion/encounter, maps SCA to three practice-feedback domains, expands structured observable-behaviour guides and conceals marking in candidate mode. Original source station text is unchanged.
- [x] Third batch (15 Dec): all 81 structural flags cleared (0 broken in six formats). 23 MCQ choice sets evened + 2 Exam Bank MCQs restored/explained (manual-fixes.json), 10 original EMQ sets given stage sentences (overlay), 22 StAMPS instruction lines and 42 reading-time sentences removed, 24 original StAMPS rows given three viva questions (overlay). Full-length original KFP cases (kfp-original-rewrite.json, deleted by an earlier import) restored; importer now keeps it. All wording authored at development time, pending expert review.
- [ ] Apply difficulty targets only after items are calibrated; current levels remain bank labels, not an official blueprint.
- [x] Owner 15 Dec: focused responsive redesign of the home page and shared navigation (clear hierarchy, teal/navy accents, consistent cards, prominent existing search, links to clinical sheets, Exam Studio, GP aids; keyboard focus and mobile menu; no invented statistics; routes, content and permissions unchanged; do not publish).

## Part 5 specialty monographs (16 Dec 2026)
- Loaded: 185 specialty monographs (164 new-standard + 21 earlier) in C4659–C4827 and 17 older numbers; catalogue 4,826, sheets 850; private bundle uploaded. 81 topics link to existing monographs.
- Open: cross-link list for the 81 linked topics is in reconcile.json but not shown inside specialty chapters; doses unverified; owner sign-in check of /c pages not done by the agent; 7 unrelated test failures from GitHub edits (emergency review wording, EMG-003, exam level balance, trade names in 7 presentation sheets, thenar atrophy).

## Exam Studio college bank (16 Dec 2026)
- [x] Load checked college bank questions (972 MCQ, 34 EMQ sets) into exam-bank/exam-studio/college; curated per-exam lists; 22 pictures attached.
- [ ] 1,767 held items in drafts/exam-bank-held.json: rewrite unequal or give-away answer choices, turn 750 clue-matching drafts into full cases, restructure 9 KFP/CCE/OSCE drafts.
- [ ] 858 loaded short stems to lengthen to 45–95 words.
- [ ] Pictures: 4 held in drafts/exam-bank-pictures/register.json (wrong match or unverified ECG); ~100 picture questions still without a located, licensed picture; non-Commons sources (PMC, DermNet, CDC) not checked.
- Exam Studio stays subscribers-only (owner 16 Dec 2026).

- [x] FRACGP/ACRRM: show all suitable moderate questions (plan 16 Dec)
- [x] MRCGP: add an EMQ part and allocate EMQ sets to it (owner 16 Dec)
- [x] Standardise/improve the held college MCQs and EMQs so they pass the import checks (owner 16 Dec) — 2,608 MCQs loaded; 131 still held (77 clue drafts, 30 uneven choices, 12 need pictures, 9 KFP/stations, 3 other)
- [x] Fix short-stem MCQs and other short questions in the live bank (owner 16 Dec) — left: 20 short main MCQs, 61 short main EMQ cases, 44 short college MCQs, ~70 main MCQs with long/uneven choices (three failed attempts each)

## Presentation master template (18 Dec 2026)
- [x] Chest pain (P1, catalogue 26) rebuilt to the owner's master redesign
- [x] Save chest pain as the generic clinical template (docs/templates, AGENTS.md)
- [x] Check chest pain pictures for topic mismatch — none attached; only ECG strips in Step 8
- [x] Non-clinical sheets: top banner matches clinical banner (not viewed in browser)
- [ ] Roll the template out to other clinical sheets (each needs its own audited `redesign` block) — waits on owner approval of the chest pain model

## Owner priorities 20 Dec 2026
- [ ] Apply the P1 (chest pain) layout to every clinical presentation, using each sheet's own wording
- [ ] Confirm the spirometry procedure page shows its tips/pitfalls banners and diagram
- [x] Asthma only: P56 on the P1 pattern; original content preserved, 16 tests passed, desktop/mobile verified; screenshots delivered. Clinical review limitations: docs/audits/asthma-p56-p1-layout-20261220.md. Other tasks remain paused.
- [ ] Paused: Part 4 two-illustration blocks per procedure (first spirometry painting saved in Files as spirometry-setup-draft.png, not yet on the sheet)

## Asthma P56 refinements (20 Dec 2026)
- [x] Moved three asthma tools posters to GP Aids; Additional questions, removed limitations display, retained Atrovent, crimson findings; desktop/mobile verified.
- [x] Aligned the asthma red arrow with Step 1B; desktop arrow navigation and phone layout verified.
- [x] Owner-only Hide/Show beside Edit for articles/presentations and on Book chapter listings; retains content and saved edits. Five visibility tests passed; controls verified on screen. No real content hidden during checks.
- [x] 21 Dec 2026: P1 layout on all 1,824 clinical presentations (derived at render time, sources unchanged); whole-term matching; arrow alignment; audit in docs/audits/p1-rollout-term-matching-20261221.md.
- [x] 21 Dec 2026: same new-format top banner on every sheet type (PresentationBanner).
- [x] 21 Dec 2026: mixed clinical + administrative layout on 119 sheets (MixedSheet); audit in docs/audits/mixed-sheets-banner-20261221.md.

## Exam Studio visual exhibits (21 Dec 2026)
- [x] Explicit 25-station register: 19 simulated ECGs and 6 licensed reference CT examples; source banks and Part 4 unchanged.
- [x] Verified CCE/OSCE/StAMPS material disclosure and review-only CT on desktop/phone; 35 focused tests passed; build clean.
- [x] Verified shared information tabs across all six players. Reported limits: derived summaries and missing authored narratives; CBD/SOO/SAMP top Materials panel is not populated (task material is separate).

- [x] Owner asked "where is my new logo?" (21 Dec): find the logo upload/commit and where the header and tab icon read it; report or wire it.
- [x] Owner (21 Dec): logo shown at about 5c coin size (roughly 19 mm, 72px) on the front page, Atlas page and Book.
- [x] Owner (21 Dec): clicked pictures (Atlas page and elsewhere) open 50% larger by default; fix the resizing controls that do not work.
- [x] Owner (21 Dec): history-taking and physical-exam pages (seen at /p/1957) back to the previous format with the new top banner; P1 layout only for clinical presentations, not exam, GP aids, non-clinical topics, atlas or clinical guides.
- [x] Owner (21 Dec, clarified): previous format + new banner for all chapters without clinical presentations (history, examination, GP aids, statistics and similar), not only single sheets.
- [x] 21 Dec: CBD/PESCI/SOO/SAMP Materials panels and checklist-based cascading prompts; verified device brand names beside generic device medicines.
- [ ] Device brand names not yet shown in guide articles or mixed-sheet medicine tables; insulin pumps, spacers and Semglee unconfirmed.
- [x] History Taking / Physical Examination topic sheets (P1957, P2014) still carried symptom-style wording ("Doctor, history taking", ABCDE) in their own data; needs owner decision on rewriting as guide pages.

## 21 Dec 2026 (evening)
- [x] History Taking (P1957) and Physical Examination (P2014) as reference chapters without symptom-style wording; remove duplicate return link on GP Aids list.
- [x] Exam Studio: show SOO and SAMP as format tabs alongside MCQ/EMQ/KFP/CCE etc. on the exam bank page.
- [x] Part 4: assign pictures to procedures (owner request 21 Dec; check which sheets have none and what pictures exist).
- [ ] Part 4 pictures still open: 10 uploaded diagrams held back (Mantoux chart has reversed thresholds; 6 near-duplicates or screenshots; 3 sign atlases); about 300 procedures still have no picture and no matching upload exists.
- [ ] History Taking chapter text still says "Always execute SOCRATES first", which conflicts with the pain-only SOCRATES rule; needs the owner's wording.

## Owner orders 23 Dec 2026 (in progress)
- [x] ECG only on very unwell, chest pain/rhythm, faint/collapse, poisoning/overdose, drowning, hypo/hyperthermia, electrolyte sheets
- [x] ECG drawings redrawn without overwriting (sheet patterns, station strips, Emergencies strips)
- [x] 14 more checked pictures linked to exam questions (shown after the answer); 5 held with reasons
- [x] Exam pictures: no text or diagnosis visible before submit (captions, alt text, burned-in titles)
- [x] Station prompts and tasks: indirect hints only, never the diagnosis or a list of problems
- [x] Prompt bubble only after a save that missed a checklist item (up to three)
- [ ] Crowded station tasks split; assessment layout for interview/questionnaire visits
- [ ] Misplaced pictures, one home per article, merge chapters 54/55, Emergencies action plans
- [x] Genetic counselling stations: pedigree or inheritance-pattern diagram per condition (Materials, no diagnosis label before submit)
- [ ] Genetics chapter pedigree diagrams, EBM definitions, mnemonic one-line format
- [x] New logo at 7 mm top-left, front page, Atlas, Book and tab icon
- [ ] Longer MCQ stories in batches
- [x] Sharp pictures: viewer opens at sharp size; chapter pictures medium, tiny ones no longer stretched
- [ ] Burned-in words on the 63 question illustrations not yet checked one by one
- [x] CBD, PESCI, SOO and SAMP: prompt bubble only after a save that missed a step (up to three)
- [ ] Interview/questionnaire assessment layout (no examination, no differentials): sheets not yet listed
- [x] Genetic counselling articles (clinical guides, 50 articles, 56 diagram pairs): labelled inheritance-pattern diagram and pedigree for each condition with a counselling article
- [x] Chapters 54/55 (empty results chapters) merged into the main Pathology and Imaging chapter; old links open it
- [x] Mnemonic letter and meaning on one line in chapters (display-time)
- [x] Empty picture boxes hidden from readers (radiology album; procedures and signs were already owner-only)
- [x] Crowded station tasks: one job at a time inside the 4–5 tasks (rule built and tested; no live station found on screen that triggers it — owner to name an example)
- [x] Exam questions that need a picture but have none (170 MCQs): owner-only placeholder with Upload and Build by Lovable, saved; not yet in mock papers

- [x] Step 11: management entries merged into the one Step 11 table (1,368 joined to a diagnosis, 5,302 shown as scenario rows); Rare and Masquerades start closed (28 Dec). Open: owner to say what is wrong in Step 13.
- [x] Three owner articles added to Clinical Guides (28 Dec)

## 31 Dec uploads (approved plan: .lovable/plan/plan-use-the-31-december-uploads-…)
- [x] Step 11 importer (scripts/import-step11-upload.ts): 22 rows / 44 medicine and dose cells on 10 sheets copied from the same row's own management wording (Batch 05 pass 06); 33 pairs held back (32 on sheets the Step 11 tool does not list rows for, 1 repeat). Audit: docs/audits/step11-upload-import-20261231.json
- [ ] Batch 05 passes 07–09 (side effects, cautions, drafted management) and the 87 cells for sheet 3053: check each against sources, then load
- [ ] Eleven listed presentations with no sheet (3018, 3020, 3021, 3027, 3034, 3035, 3037, 3072, 3079, 3080, 3106): recovered drafts 3037 and 3079 fail the import check (history mnemonic/letters empty; 3079 history items lack questions); the other nine exist only as outside PDFs/JSON write-ups to check
- [ ] Sign pictures: 1000 set, Additional 500, 100 illustrations, numbered sign volumes → dedupe, attach, owner/editor queue; caption-saving fix; remove two "TEST sign 29 Dec" entries
- [ ] Examination modules PE-01–PE-66 and 31 AMC cards: compare, add missing; AMC cards as numbered steps
- [ ] Telehealth 26 sheets: apply sourced amendments after checking each link
- [ ] Preventive Care PC short sheets and Fitness to Fly: compare and add checked material
- [ ] Register check: 2,716 listed items open in the app
- [ ] Owner rule 31 Dec 21:16: uploads are information only, never copied in; add 2–3 page summaries to presentations, physical examination chapters and AMC sheets (plan: .lovable/plan/plan-use-the-uploaded-files-as-information-…)
- [ ] Signs PDFs received 21:19 (Neurological, Peripheral nerve, Paediatric signs, Histopathology, Musculoskeletal, Radiology, Pathology): use as information for sign entries in the signs stage
- [x] Summary panel (closed by default, prints alone) on 64 physical examination chapters, from the three-page edition; AMC short cards already are numbered steps with dot points, so they get no separate panel
- [ ] Summaries for the 2,388 presentations (volumes Q1–Q6), chapter by chapter, with the check that withholds lines disagreeing with the current sheet
- [ ] Cardiovascular examination summary: the three tables on its second page (signs, murmurs, manoeuvres) could not be read reliably and are left out

## Picture tools on every sign (owner, 31 Dec 2026)
- [x] Adenoids and Epiglottitis X-ray Guide(1) added to Radiology and ultrasound (81 pictures)
- [x] Add / Create with Lovable on every pictureless sign row (physical 518, radiology 101, pathology 171), 337 Radiology Album tiles, examination findings and Physical Signs cards
- [x] Create with Lovable beside Replace on plates, guide slots, Atlas pictures and emptied slots
- [ ] Grid-style sign tables (names across a row) share their section's picture space; per-sign spaces there need the tables restructured – owner decision
- [ ] Procedure sheets (Part 4) "Picture to come" boxes have no tools – on hold with Part 4
- [x] Six cross-listed imaging posters shown to readers again (owner approved 31 Dec; Hide flag cleared, nothing else changed)
- [x] Radiology and ultrasound gallery: 221 distinct sign pictures added (302 shown); six held with reasons; Radiology Album links open the illustrated guide; ZIP backup in six parts in Files
- [ ] 302 radiology pictures from the Additional 500 set without a confirmed name (99 caption guesses, 203 topic-only) held until named by the owner or a by-eye pass
