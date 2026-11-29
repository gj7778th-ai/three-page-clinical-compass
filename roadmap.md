# Roadmap
- [x] Current build: manifest-based searchable coverage and duplicate-safe external presentation import; 61 tests passed, P135 reading and desktop/mobile filters verified.
- [x] Current condition: add missing C144 Acute Pericarditis with source-checked notes and three questions; preserve existing conditions and verify its reading page.
- [ ] Expand every standalone Part 3 guide/tool into a substantive chapter; consolidate numbered coloured navigation; preserve source guides and existing identifiers; verify desktop/mobile reading.
- [ ] Current batch: inspect catalogue; add adult hyperkalaemia, paediatric hypoglycaemia and missing P187; validate and check live sheets without publishing or touching Exam Studio
- [x] Keep clinical sheets out of the publishing server package and verify existing sheets still open
- [x] Plan: pending chapters and fixes
- [x] Ramadan fasting with diabetes presentation
- [ ] Write 468 missing presentations with `bun scripts/run-presentation-batches.mjs --batch 10 --max 5` (blocked: AI credits ran out; resume once credits are added).
- [ ] Then import 4,195 missing condition sheets (blocked: externally authored, source-reviewed JSON; presentations remain the priority).
- [x] Ramadan fasting full sheet in Endocrine & Metabolic (P2863)
- [x] Refusal of treatment guide with scenarios (general, not only Jehovah's Witness)
- [x] Two refusal-of-treatment presentations (adult, minor) with full sheets
- [x] Jehovah's Witness presentation; DNR scenario for inoperable aortic aneurysm
- [ ] Caveats & pitfalls box on presentations; typical case on conditions (writer + backfill)
- [ ] Update Medicare item numbers (health assessments, care plans, mental health plans, FPS)
- [ ] Blue/green keyword colouring on presentation and condition sheets
- [x] Safe offline import pathway for external presentation drafts (dry-run, reader-format validation, duplicate protection, byte preservation).

- [ ] Current request: correct atlas-wide chapter/guide miscouplings, preserve P identifiers, and author the missing pancreatic-focused P135 sheet; run regression and reading checks.

## Chat draft rescue
- [~] Extract sheet drafts (28 Nov chats done: 435 presentations, 92 conditions; started 21–27 Nov exam questions and care plans; more rounds needed) (presentations, conditions) and MCQs/KFPs/CCEs from chat history into drafts/chat-extracts (unreviewed, not published)
- [ ] Owner reviews drafts in /review; approved, check-passing items load via "Load approved batch" (waits on owner review)
- [x] Convert text drafts into sheet format: 388 presentations + 88 conditions converted (sections the drafts lacked marked, not filled); 51 flagged needs edit
- [ ] Complete the marked sections of converted sheets from sources (waits on owner/external authoring)
- [x] Split exam replies: 13 of 17 loaded into Exam Bank 'Recovered chat questions'; 3 KFPs + 1 CCE need edit (write-in questions / no tasks)
- [x] Owner approval applied: 11 conditions + 13 exam items loaded
- [x] Leftover sheet groups filed into best-fit chapters + new Miscellaneous chapter (P numbers unchanged)
- [~] AI-fill marked sections (owner approved 28 Nov): 2 of 476 done and loaded (P1113, P1847); fills saved in drafts/chat-extracts/ai-fills/; then 51 flagged drafts, 3 KFPs, 1 CCE
- [ ] dig out remaining chat drafts (21–27 Nov) in further rounds

- AI-fill progress (28 Nov): 8 of 525 loaded (P1113, P1847, P1894, P1483, P1485, P1439, P427, P430). 51 flagged drafts now converted under catalogue numbers via converted/overrides.json (45 still to fill), then 468 remaining converted sheets, then 3 KFPs + opioid CCE. Fills in drafts/chat-extracts/ai-fills/batch-NN.json; examination/investigations must be {area|test, detail} objects.

- Exam recovery (28 Nov): 140 more questions loaded into Recovered chat questions (51 MCQ, 79 EMQ, 6 KFP, 4 CCE incl. earlier); 14 held as needs edit. Older replies 1786-1963, 1700-1711 swept; 2056/2105 KFPs not yet parsed.
- Review the 8 AI-drafted sheets for clinical inaccuracies (owner request 28 Nov) — report in .lovable/reviews/ai-drafted-review.md.
- Owner request 28 Nov: after recovered sheets, AI-generate the 482 missing presentations, missing conditions (full detailed sheets, every section) and Part 3 procedure sheets, all marked AI-drafted, unreviewed.
- Order (owner 28 Nov, latest): 40 flagged presentations → 385 other recovered presentations → 92 recovered conditions (full) → 482 never-written presentations → Part 3.
- Merge duplicate Takotsubo condition sheets (C106/C107) into one; flag all recovered conditions (owner 28 Nov).
