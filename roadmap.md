# Roadmap
## Mandatory presentation authoring — 5 Dec 2026
- [ ] Genetics: import uploaded 50-topic list, write patient-issue clinical consultation guides, complete S76–S93 coverage, add a genetic-testing article and verify chapter links.
- [ ] Preserve uploaded instructions; classify all presentations and produce an auditable completion register.
- [ ] Apply conditional Type A/B/C presentation formats and test representative clinical, semi-clinical and non-clinical flows.
- [ ] Individual clinical/legal correction and authoritative reference verification of every flagged sheet — requires qualified editorial review; automated classification is provisional, not clinical approval.
## Chapter corrections — 4 Dec 2026
- [x] Source, re-host and verify nine real licensed Radiology Album scans; retain attribution and exact clinical target matching (41 pictures now displayed).
- [x] Investigate imaging atlas: all 8 omitted diagnostic PDF pictures restored; representative pictures load in all three atlases.
- [ ] Radiology Album remaining 337 picture slots — uploaded packs contain registers/links, not image files; further sourcing is blocked by Wikimedia rate limits (332 searches refused). Discovery progress is saved; retry tooling stops on refusal instead of sending further requests.
- [x] Add the newly uploaded complete exam-attempt chapter at the top of Exam Studio.
- [x] Place the CBD marking guide in Exam Studio, preserving its existing address and full text.
- [x] Record standing project instruction: never cut or trim supplied chapter text or pictures; remove only the owner’s prompts to ChatGPT.
- [x] Audit recent chapters: restore all 43 original consultation sections; retain all 170 rural cases and 140 lifestyle + 283 imaging raster pictures; mapped atlas pictures all present.
- [ ] Full-source comparison for Genetics and the Grand Illustrated Atlas — original owner Genetics text not located; matching source version for the atlas’s 347 pictures not established (existing text/pictures retained).
- [x] Restore Chapter 13 healthy food plate and correct guide picture alignment.
- [x] Expand Medical Statistics & EBM with explanatory text and worked examples.
- [x] Restore full rural/remote chat case text in the reading chapter, retaining existing summaries.

- [x] Compact sheet template: content-aware heights, horizontal triage, full-width history and natural-height panels; verified on desktop and narrow screens.
- [x] Block print, save, copy and right-click on all sheets
- [x] Recovered chat guides (17 at /guide) + 47 MCQs loaded (Dec 1)
- [ ] Recovered chat content not yet placed: FPS stations as playable Exam Studio stations, uncertainty presentation sheet, foreword page, CVS home preview, subscription $200/$500
- [ ] Presentation writer resumed (Dec 1) for remaining 329 sheets, folding in chat-discussed rules (compound tricky content, full-width pictures)
- [x] Sheet pictures fit full sheet width
- [ ] Generate the remaining missing presentations (running in background: `bun scripts/run-presentation-batches.mjs --batch 10 --max 50`; resume with the same command if it stops)
- [ ] Part 3 procedure sheets from the uploaded procedure archives (rewritten into the standard procedure template, PR numbers kept)
- [ ] Exam Studio: load uploaded question sources as static data with names, wording and order changed
- [x] Two-tier GP domains (Essential / Preferable) on presentation sheets
- [x] Everyday Non-Clinical Scenarios chapter
- [x] Three new presentations added to the catalogue (penile rash, unwanted pregnancy, implant with heavy bleeding) — sheets written by the generator run
- [x] Specialty guides shown in their specialty chapters
- [x] Part 3 renamed and placed before Skills (now Part 4)
- [x] Examination pictures added to system sheets (13 sheets)
- [x] Physical exam sheets (29) built from chat modules, checked, no review flag

- [done] Procedure sheets: lipoma removal (PR33), ingrown toenail wedge resection (PR35)
- [done] Move History Taking, Physical Examination, GP Tools to start of Part 1; Care plans & assessments to end
- [done] Merge Part 4 chapters 3+ into end of Part 1 (single part)
- [done] Exam Studio as Part 2: import uploads (dedupe, rewrite, levels), studio page, global note
- [running] Exam bank targets: MCQ 5000, EMQ 4000, KFP 1500, StAMPS 1000, CCE 600, OSCE 600; levels 40/40/20 (gap via dev-time AI)
- [done] Parts 3 Conditions and 4 Procedures marked "Coming soon"
- Presentation writer: finish remaining ~369 sheets (running)
- Care plan sheets (after presentations)
- Harder MCQs: long clinical stems, plausible homogeneous options, next/best investigation and management questions (rewrite generator; regenerate weak items)
- Harder KFP, StAMPS, CCE and OSCE: nuanced evolving cases, plausible distractors, competing priorities
- Write MCQs and EMQs in parallel until targets (MCQ 5000, EMQ ~4000 cases)

- Part 2 mock exams and study tools: built
- Exam bank writers running in parallel toward targets (MCQ 5000, EMQ 4000 cases, KFP 1500, StAMPS 1000, CCE/OSCE 600)
- Exam writing style guide: done (scripts/exam-style-guide.md)
- Merge Exam Bank into Exam Studio: done
- [ ] Import the original Exam Studio exactly as it is on GitHub (needs GitHub access to the repo)
- [ ] MCQ 7,000 / EMQ 5,000 cases writers (running)
- [ ] Remaining 329 presentations (running)
- [x] Interactive CCE/OSCE/StAMPS stations (timer, typed answer, staged prompts, checklist marking)
- [ ] Book questions: Oxford Assess & Progress (Specialties, Surgery), EMQs in Clinical Medicine, Nasir Shah MCQs → reworded into Exam Studio bank
- [x] Turn five FPS practice guides into playable step-by-step Exam Studio stations
- [x] Clinical-uncertainty presentation (new P number at end) in standard sheet format
- [x] Foreword page (/foreword) linked from home and Book
- [x] Subscribe page: $200/yr introductory, $500/yr after completion, feature details, blurb (checkout not yet connected)
- [ ] Add 1,000 Difficult/Very difficult compound-option MCQs (background writer)
- [ ] Upgrade all CCE/OSCE stations: 150-250 word briefs, 6-8 tasks, per-task prompts, 15+ checklist items
- [ ] Write Telehealth (25) and Trauma (4) chapters, which had guides only — prioritised in the running writer

- Raise MCQs to 3,500 for now (owner 30 Nov), then 5,000 later; sources: uploaded books, RACGP check units, Nasir Shah (scanned, needs OCR), Imran MCQs
- Guides and 200 pathways: writers running; /pathways page
- [x] Erectile dysfunction, ejaculation and testicular topics moved to Men's Health
- [x] FPS practice stations moved into the FPS chapter
- [x] Add Drug Safety Reference PDF as a section of the Therapeutics chapter
- [x] Exam Studio: tabs for Clinical Guides and Pathways
- [x] Pathways: show steps as cascades

- Yard wound CCE/OSCE/StAMPS: keep cross-format overlap at or below 20 percent

## 1 Dec 2026 requests
- [x] Move In-flight emergencies chapter to Aviation / Travel medicine
- [x] Part 2 Exam Studio in Book: dark green / rust instead of yellow; tab text "Open Exam Studio"
- [x] Import latest MCQs and report exact count toward 5,000
- [ ] Remaining presentations (writer running)
- [x] Exam stems (new items; existing items keep old length until rewritten): MCQ/EMQ 3–5 lines (~45–90 words), KFP 3–7 lines (~45–130 words); short realistic options (book style)
- [x] Add MBS item numbers to 45–49 health assessment (from AusDoc uploads)
- Number Guidelines/Pathways chapters (68, 69); fix chapters 61-67 that don't open
- CCE/OSCE/StAMPS: 3-5 tasks only
- Stop EMQ writing; run MCQ writer
- Restore original CCE/OSCE format in Exam Studio
- Trim long MCQs (e.g. MCQ 0004) and remove curriculum/blueprint/college mentions from items
- Scenario length 35–50 words (EMQ+MCQ) unless chart/table/pathology report
- No investigation results in CCE/OSCE/StAMPS opening briefs (new stations)
- Remove result-based diagnoses from existing station openings (running)
- [done] Pathways and Guidelines removed from Exam Studio (kept in Book Part 1)
- KFP: questions clearly visible (not hidden in narrative); each question shows its own options
- [done] KFP questions shown separately with own options (24 multi-question KFPs)

## Original Exam Studio restoration
- [x] Retrieve original GitHub players and all static exam content; preserve existing bank
- [x] Restore 4–6 working boxes/tasks, missed-step prompts and full marking/model answers
- [x] Verify CCE, OSCE and StAMPS on desktop/mobile
- [x] Colour chapter 68/69 tabs, hide text under headers
- [x] Part 1 banner; owner-only review/edit/save/delete on sheets

- [ ] ENT/oral signs 0122–0171 on /signs: text done; pictures wait on the image archive (set "image" in public/signs/ent-oral.json)
- [x] Citations with publisher links and currency flags, review box (2-year cycle) and owner review status list on presentation sheets
- [x] Station analytics: submissions, scores/pass, retries (built-in visitor analytics)
- [x] ECG question answered; chapter built
- [x] ECG Interpretation chapter: 17 topic pages at /ecg/$slug (Dec 1)
- [x] Teleconsultation: 4 owner source sheets + clinician note template (/telehealth-note)
- [x] EMQ practice: per-case answer picker, Check answers, score, Try again
- [ ] Presentations: writer running in background (61 missing at start, 1 Dec)
- [x] Book filter: AI-drafted vs reviewed presentation sheets
- [x] Exam Studio topic filter (with existing difficulty filter) for EMQ sets and other formats

## 2 Dec consultation and exemplar requests
- [ ] Convert non-clinical presentations to narrated stepwise guides and merge duplicate clinical discriminating panels.
- [ ] Integrate and test all six uploaded exemplar stations with exam-specific staged disclosure and self-assessment; no bank expansion until verified.

- [ ] Ensure owner sheet Review/Edit/Delete/Save controls include revised-by attribution.

- [ ] Incorporate uploaded Emergencies chapter into Part 1.
- Show Procedures as Part 4 (hidden from public via PROCEDURES_PUBLIC); Conditions becomes Part 3
- [x] Retry P1388 five blank panels (mark AI-drafted, unreviewed)
- [x] P1360 interaction warnings
- [x] Medicines panels on P1369, P1370, P1542, P1556, P1574 only where clinically appropriate
- [ ] Owner review queue: list AI-drafted sheets, approve/edit/track (builds on existing owner tools)
- [x] Owner-only Edit/Review/Save/Delete bar at bottom of every sheet
- [ ] Write new sheets for the empty emergency categories (abdominal, eye, diabetic)
- [x] StAMPS uses the shared per-task player.
- [x] Small font for references at end of sheets
- [ ] Emergency template sheets (EMG-001…) in the 17-section template, priority 1–2 first; shown in the Emergencies chapter
- [ ] Companion modules: ECG, paediatric doses, reception triage, drills/trolley, rural retrieval
- Exam Studio: paused by owner (2 Dec 2026)
- [ ] Write remaining emergency topics in a shorter crisp format
- [x] Owner/editor 'Update the app' tab on home: yearly reference-update scan
- [x] ECG tracings in the Emergencies ECG module
- [x] Book parts: Emergencies Part 2, Exam 3, Procedures 4, Conditions 5
- [x] Renumber chapters within each part
- [x] Specimen procedures with pictures: nail wedge resection + phenolisation; paediatric circumcision
- [ ] Next illustrated procedure (waiting for owner's choice)
- [x] GP Aids: STOP-BANG, Epworth, Mallampati, GCS/AVPU, IPSS, DASS-21, functional assessment (ADL/IADL/Barthel/TUG/clock)
- [x] GP Aids: disability scores (WHODAS-12, Barthel, Lawton IADL, mRS, CFS, ECOG)
- [x] GP Aids: MMSE and GPCOG tap-to-score, ABG interpreter, WHO growth charts — all flagged AI-drafted
- [x] Autism Spectrum chapter + Autism and Developmental Delay clinical guides
- Station prompts appear only when a vital checklist step is missed (toggle, on by default)
- Case length fix: KFP/station case-trim and MCQ trim retry running; then rebuild Exam Studio with the upload pool (copy to /tmp/pool) and recheck lengths
- [ ] Exam case refit (stories 3–5 lines, vitals/results/medicines as dot points) — background run, then rebuild Exam Studio
- [ ] Audit MCQ/EMQ/KFP choices: drop absurd, unrelated or revealing options; keep plausible distractors
- [ ] Exam items: show no question source; rename and reword borrowed items (names, wording, numbers)
- [ ] Grow MCQs to 5,000 — background writer running, then rebuild Exam Studio and check count
- [x] Custom-length timed MCQ paper
- [x] Station tasks as collapsed tabs: open to task, answer box (type/dictate), embedded prompt toggle
- [x] Stations (CCE/OSCE/StAMPS): patient details and case shown on task pages; examiner findings and prompts hidden
- [x] Station domain rubric auto-marked from candidate responses
- [x] Exam material tab on every station task (auto-on when material exists, availability note)
- [ ] MCQ 40% step-on style; MCQ/EMQ 35–60 words, KFP ≥70 words
- [done] Merge practical-procedure-atlas repo + batches 6, 8, 9 into Part 4 (/procedures, 243 sheets)
- [ ] Replace geometric procedure diagrams with realistic painted/book-style illustrations (painterly sketches for genital anatomy)
- [ ] 45 outline-only atlas sheets need full text
- [ ] Exam questions: pictures for dermatology, stroke, Bell's palsy, X-ray/CT/MRI/US, fractures, genetic syndromes; charts for spirogram, audiogram, ECG, EEG, EMG
- [ ] Dermoscopy pictures for skin-lesion questions (from uploaded dermoscopy PDFs)

- Import and refine the new ChatGPT chapters the owner added to the GitHub atlas repo (gj7778th-ai/practical-procedure-atlas or main atlas repo).


- [ ] Build procedure sheets 031–061 with posters from the owner's PDFs (needs the source files; last backup said they were missing)
- [ ] Card payments live: owner completes go-live in the Payments tab
- [ ] Physical Signs Atlas: search + filter by body system, condition, imaging modality
- [ ] Procedure sheets from the South African manual: rewrite as dot points under headings/steps, picture space, remove author/book names and references
- [ ] Add aesthetic procedures category and sheets; fill remaining missing/outline procedure sheets
- [x] Import the completed 96-KFP batch; verify answer keys and 1,443 distinct KFPs in the combined original/new bank.
- [ ] Continue KFP expansion from 1,443 to the 1,500 target (57 remaining; no writer currently running).

- [x] KFP practice quiz page (/exam-studio/kfp) over all 1,443 KFPs
- [x] Subscriber dashboard (needs a test payment to verify): status, payment history, renew/cancel (Stripe portal)
- [~] (writer running) Write remaining 57 KFPs and rebuild bank to 1,500
- [x] Implant sheet: removal tips + more accurate pictures
- [ ] Implant sheet pictures: waiting for owner's accurate pictures (AI ones removed)
- [ ] Write missing mental-health presentations (AI-drafted, unreviewed)
- [ ] Label all remaining Part 4 pictures (A, B, C… with captions), section by section
- [x] Picture editor for owner/editors (per-picture instructions, listed on owner dashboard)

- One-page 1–2 minute summary per Part 1 presentation (wording, key questions, common/rare/very rare causes table, investigations, not-to-miss, management/disposal tips; non-clinical: steps + tips)
- [ ] Dec 3: one-page summary key questions first on every sheet type; Step 2 directly after Step 1 (variant differentials moved to differentials page); rash sheet CUL DVA EVIE; Radiology Album pictures; Medical Statistics & EBM chapter (needs the 80-page PDF)
- [ ] Dec 3: 12 brief EBM & Biostatistics chapters in GP Aids (src/lib/ebmAids.ts)
- [x] Live Wikimedia/Open-i picture browser with all 1,000 targets in the Grand Illustrated Atlas (Dec 3)

## Dec 3 requests
- [ ] Reconcile earlier chat orders with delivered features, recover missing source material, and execute remaining requests after atlas/chapter fixes.
- [x] Atlas cleanup: bounded two-column pictures, enlargement, imaging layout repairs, chapter labels and confirmed misplaced-topic corrections; desktop/mobile and 55 regression tests checked.
- [ ] Atlas clinical caption/image correspondence audit: combined PDF labels and source plate ordering require verification; layout repair does not certify clinical accuracy.
- [x] Exam Studio and procedure education/competency notices; purple/green one-page summary emphasis and focused physical examination.
- [ ] Vita emblem (real file) on home, Book header, browser tab; publish
- [ ] Local anaesthesia chapter (infiltration, field, digital/facial/haematoma, Bier's block, topical EMLA/AMETOP, sucrose, devices, LAST)
- [ ] EBM chapter: cover every topic of the 80-page notes, brief, with figure/table/graph details and medical examples
- [ ] Physical Exam chapter: move 3 system poster articles in; add Remote (telehealth) physical examination
- [ ] Teleconsult chapter: improve from uploaded telehealth documents
- [ ] Pathology guide: include interpretation data word for word from upload
- [ ] ECG strips: resolve prose patterns to distinct waveforms (P26 etc.)
- [ ] Burns & scalds (P1869) → Emergencies; remove empty Local Anaesthesia presentation chapter
- [ ] Microsleep in P2873 and sleep guide
- [ ] Photophobia "light hurts my eyes"; patient-voice titles for bare clinical titles
- [ ] Rural & remote emergencies and retrieval: expand with Australian sources
- [ ] Remove stray < > symbols; reformat South African procedure sheets
- [ ] Duplicate/misplaced chapters and presentations at the end of the Book
- [ ] Book chapters open downwards without page jump
- [ ] Grand Illustrated Atlas: attach confirmed real images (waits on owner confirming pictures)

## 3 Dec 2026 requests
- [x] Presentation one-page summary redesign: Calibri, coloured section headers, purple opening words, green key terms (not CBD)
- [x] 170 CBD cases into Exam Studio as 30-minute playable cases (raw chat copies saved in drafts/chat-extracts/cbd/raw)

## Open (3 Dec 2026)
- [x] CBD marking guide and category ratings.
- [x] CBD dose review report (owner to edit).
- [ ] Exam Studio quality scan: short MCQ/EMQ stems, KFP < 8 lines, giveaways; rewrite to standard.
- [x] StAMPS uses the shared per-task player.
- [x] GitHub Exam Studio bank already merged (identical files).
- [ ] Blend uploads: GT-Atlas-main, gp-exam-atlas-main_1, PF/ECP chapters pack, Drug Overdose & Antidotes, Exam Studio Lovable Instructions.
- [ ] Rewrite below-standard items from the quality scan (1,731 short MCQ stems, 1,462 uneven options, 800 AI KFPs under 8 lines, 2,079 short EMQ cases); owner's 1,000 original KFPs kept unchanged unless owner approves.
- [ ] Write original-wording procedure sheets for the 218 Pfenninger/ECP chapters not yet in the atlas (register in drafts/chat-extracts/raw/pf-ecp-chapters-register.csv).
- [ ] Review the Exam Studio build spec (drafts/exam-studio-spec) against the current Exam Studio.
- [x] Unfinished parts hidden from public.
- [x] Parts 4–5 sheets moved to locked storage.
- [ ] Security left: withdrawn pages stay readable as files (none withdrawn now); condition titles list in the Book code; role-check and practice-score warnings.

- [x] Integration tests: role checks through table rules on full test database
- [x] Audit every endpoint exposing account/role info; add tests for gaps

## Book fixes (5 Dec 2026)
- [ ] Merge step-by-step cardiovascular exam into S15 sheet
- [ ] Chapters 63/64: confirm which two items to combine
- [ ] Chapter 65 grand atlas completion + merge physical signs articles
- [ ] Chapter 56 missing article
- [ ] Past-48h chat requests sweep

## Pending chat requests — 5 Dec 2026 (owner: "implement all changes discussed")
- [x] P2687 scrotal pain: appendix testis torsion + blue-dot sign (differentials, findings, examination)
- [ ] AUSDRISK full interactive calculator in GP Aids
- [ ] Wide tables never wrap one word per line (horizontal scroll, min widths)
- [ ] Unified search (titles, symptoms, diagnoses, synonyms, P/C/S numbers) with example prompt
- [ ] Logo on every page + copyright notice (Vita Clinical Education)
- [x] CCE/OSCE/StAMPS: task-to-task progression, Prompt + Exam Material tabs under every answer, Continue button placement
- [ ] Exam Studio ECG strips (PE, pericarditis, Brugada 1/2, K/Ca disorders, sick sinus, Takotsubo) on matching items
- [ ] PESCI section (105 scenarios, CBD pattern)
- [ ] Subscribe page: five career-stage tiers and prices
- [ ] 12 peripheral nervous system presentations
- [ ] Merge step-by-step cardiovascular exam into S15; chapter 56 article; chapter 65 atlas + physical-sign merge
- [ ] EBM chapter section 36: eight full worked case studies
- [ ] Ingrown toenail picture: electrode tip in lateral groove pointing to matrix apex
- [ ] Procedure Atlas pack integration (52 sheets, bedside tools)
- [ ] Chat-drafted MCQ/EMQ/KFP/stations into Exam Studio via importers (flagged unreviewed)

## 5 Dec 2026 — Part 1 + guides (Part 3 on hold)
- [running] 11 new presentations (PNS ×10, police blood-alcohol test) P2197–P2207
- [ ] Enrich P1846, sciatica, MS, concussion, P1568 anti-doping, P2160 mastalgia
- [x] Clinical guides: pathology/imaging split, cannabis guide out of radiology, anti-doping + blood-alcohol guides, S15 CVS merge, AUSDRISK calculator, table wrapping, coloured headings
- [ ] Chapter 56 missing article, chapter 65 atlas merge
- [x] Sweep last 72 hours: remaining promised items are procedure work (GPAP renumbering, 107 SAFPM cleanup, 700 chat procedures) — held because owner said build Part 1 and guides only
- [done] Improve the health-check blood test presentation (owner 5 Dec 2026)
- [done] PESCI section in Exam Studio (99 of 100 cases; case 98 could not be written by the AI writer)
- Import chat-written exam items from 3–4 Dec into Exam Studio (in progress)
- 700-procedure chat compendium saved in drafts (list in Files); Part 4 import waits for owner go-ahead
- [done] Part 4 regrouped; 95 aesthetic pages added (P142–236). Remaining: owner review of aesthetic pages; pictures for them.

- [x] Part 4: delete button beside each procedure in the list (owner only), so unwanted ones can be removed
- Fix missing Adolescent Health gender dysphoria guide/presentation (check /guide/adolescent-gender-health)
