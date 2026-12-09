<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Author clinical JSON in src/data/cardio, src/data/pres and src/data/cond; the build-time sheet-assets plugin copies unchanged bytes to public/data and builds a compact hashed manifest; load individual sheets by HTTP, never import or glob their contents — why: thousands of sheets must stay out of the publishing server bundle while generator paths and identifiers remain stable. Catalogue (src/data/catalogue.json) is grouped into chapters in src/lib/chapters.ts; textbook topics use s="@<Chapter name>". Display numbers P#/C#/S# are computed in chapters.ts.
- Standard history question sets live in src/lib/historyTemplate.ts and render on a dedicated page 1b via HistoryFull — why: static, credit-free, and page 1 has no room.
- Treatment evidence grades come from conditionMgmt[].evidence, falling back to the static keyword map in src/lib/evidence.ts — why: credit-free coverage for older sheets.
- GP Atlas template data (18 GP domains, category overrides, admin workbook, family pattern boxes) lives in src/data/refs/gpatlas.json, accessed only via src/lib/gpAtlas.ts — why: static, credit-free, one place to update when new template versions arrive.
- Administrative/ethical/paperwork presentations render AdminSheets (6 formats from src/data/refs/admin-formats.json, kind via adminKind in src/lib/nonClinical.ts) instead of the clinical sheets — why: certificates, forms, complaints and dilemmas need their own steps, credit-free.
- Expand reference chapters with sectioned supplements alongside unchanged source guides; append missing guide chapters after existing skills and retain all prior S identifiers — why: richer content and numbered navigation must not invalidate established links or numbering.
- Resolve presentation homes from explicit textbook tags, then official catalogue sections (including standalone sections), and only then title keywords for sectionless items; keep P identifiers in src/data/presentation-numbers.json and permit reference substitution only for explicit guide requests — why: correcting placements must not renumber sheets or replace clinical presentations with unrelated guides.
- Compute coverage from catalogue metadata and packaged manifest paths, never writer-run statistics; availability is not clinical review — why: progress must reflect content that can actually be opened.
- Import presentation JSON (external, or AI-written carrying review "AI-drafted, unreviewed" per owner decision 28 Nov 2026) through scripts/import-presentations.mjs with whole-batch validation, canonical catalogue IDs and exclusive file creation; default to dry-run and preserve bytes — why: deterministic maintenance must not generate clinical text, overwrite existing sheets or renumber links.
- Import externally authored condition JSON through scripts/import-conditions.mjs (same whole-batch, dry-run, exclusive-create rules, keyed by conditions.json numbers) — why: Vol 2 grows without AI-written text or overwriting existing monographs.
- drafts/chat-extracts holds unreviewed chat-recovered drafts outside src/data; never package or link them — why: content must be reviewed before it reaches the atlas.
- Recovered drafts reach src/data only via scripts/review-queue.mjs and the standard importers; owner (28 Nov 2026) auto-approves AI-filled sheets that pass checks, which keep review "AI-drafted, unreviewed" until owner review — why: content must stay visibly flagged and pass validation.
- Text drafts become sheet JSON only via scripts/convert-chat-drafts.mjs into drafts/chat-extracts/converted (deterministic, copies draft words, marks absent sections, exclusive create); sheets with markers stay blocked; owner (28 Nov 2026) allows AI to fill marked sections in development, recorded in aiDrafted[] with review "AI-drafted, unreviewed" shown on the sheet — why: converter itself stays deterministic and AI text stays visibly flagged.
- Recovered exam replies are split by scripts/split-exam-drafts.mjs; approved items load only into public/exam/recovered.json — why: existing exam units and IDs must never change.
- Missing presentations are AI-written only at development time via scripts/generate-presentations.mjs (worklist: scripts/presentation-worklist.mjs, loop: scripts/run-presentation-batches.mjs) using openai/gpt-6.1-terra, never Astra; output goes to drafts/ai-generated/pres, passes checkSheet plus the import-presentations validator, and loads marked "AI-drafted, unreviewed" — why: owner approved AI writing (29 Nov 2026) while the published app makes zero AI calls.
- GP domains on presentation sheets are two-tier: the `essential` list in src/data/refs/gpatlas.json names the always-shown Essential rows; all other domains are Preferable, flagged ★ when triggered by category overrides — why: keeps every consult safe without cluttering sheets.
- Specialty guide chapters display inside their Part 1 chapter via GUIDE_HOME in src/lib/chapters.ts and are hidden from the skill chapter list; S numbers are still computed from the full skills list — why: guides sit with their specialty without renumbering links.
- Book parts: 1 Presentations, 2 Emergencies, 3 Exam Studio, 4 Procedures, 5 Conditions (order in src/routes/book.tsx); S/P/C/PR unchanged — why: owner (2 Dec 2026).
- Parts 4–5 "Coming soon" publicly (flags in src/lib/devPreview.ts); owner/editors see all — why: owner 3 Dec 2026.
- Examination picture plates are CDN asset pointers in src/assets/exam-plates, mapped to posters via PLATES in src/data/posters/extra.ts — why: images stay out of the repo and bundle; one place to attach new plates.
- Physical examination sheets: recovered chat modules in drafts/chat-extracts/exam-modules → scripts/build-exam-modules.py (deterministic, with a FIXES list for checked corrections) → public/exam-modules/*.html, fetched by /exam/$slug; module list, plates and findings in src/lib/examModules.ts — why: static, bundle-free, one place to map pictures; owner wants no review flag on these sheets.
- Run import-exam-studio.py with a directory holding uploads-pool.json (e.g. copy to /tmp/pool) — why: without it the bank rebuilds from drafts only and shrinks.
- Chat-only content is recovered by scripts/recover-chat-content.py from drafts/chat-extracts/raw/2026-11-30-chat into public/chat-guides (shown at /guide, list in src/lib/chatGuides.ts) and drafts/ai-generated/exam/mcq-chat-recovered.json; trade names stripped except vaccines — why: chat drafts reach the app deterministically, flagged unreviewed.
- Exam Studio (Part 2, /exam-studio): static chunks in public/exam-studio built only by scripts/import-exam-studio.py from drafts/exam-studio-src/uploads-pool.json (deduped uploaded batches) plus drafts/ai-generated/exam; dev-time gap filling via scripts/generate-exam-items.mjs (loop: scripts/run-exam-batches.sh, openai/gpt-6.1-terra); levels assigned 40/40/20 Moderate/Difficult/Very difficult per format; items marked "AI-drafted, unreviewed"; former Exam Bank units (public/exam) merged in by the importer; /exam-bank redirects to /exam-studio — why: owner targets (MCQ 5000, EMQ 4000 cases, KFP 1500, StAMPS 1000, CCE/OSCE 600) with zero runtime AI.
- Care plan sheets: list in src/lib/carePlans.ts, static HTML in public/care-plans/<slug>.html written only by scripts/generate-care-plans.mjs (checkCarePlan gate: 10 sections, no brands, retired 721/723 only marked retired), shown at /care-plan with "AI-drafted, unreviewed" — why: Part 1 ends with full care plans, bundle-free and zero runtime AI.
- AI MCQs rotate question_type 30% diagnosis / 30% management / 25% investigation / 15% treatment (MCQ_ROTATION) — why: owner wants diagnosis questions alongside next-step items.
- AI exam items pass the quality gates in scripts/generate-exam-items.mjs (plausibleMcq: 45–95-word stem, short similar-length options ≤90 chars; minimum case length for KFP/StAMPS/CCE/OSCE); import-exam-studio.py drops AI MCQs failing the same gate — why: owner wants tricky, non-guessable items.
- Mock exam: one short mixed paper (MIXED in src/lib/examPractice.ts), browser-only; progress in localStorage gp-atlas-exam-progress-v1; self-ratings update the saved mock — why: owner 6 Dec 2026, zero runtime AI.
- Exam item writing follows scripts/exam-style-guide.md (NBME, key-features, RACGP CCE/AKT-KFP, ACRRM StAMPS, check-unit evolving cases), injected into the writer prompt — why: owner wants items built the way real exam items are manufactured.
- Exam Studio hides item titles (except EMQ themes) until the answer is checked; writers keep titles neutral, options matched to the case's site/nature, KFP cases 3–7 lines (45–130 words); MCQ/EMQ stems 3–5 lines; book-length narratives and options (owner 1 Dec 2026) — why: titles must not give away the diagnosis.
- FPS stations are example dialogues shown only as the guide page /guide/fps-stations (unchanged HTML), never played or marked as CCE stations; /exam-studio/fps redirects there — why: owner 2 Dec 2026.
- generate-presentations.mjs --only <n> writes a single catalogue item — why: targeted owner-requested sheets without waiting for the worklist.
- generate-exam-items.mjs --hard writes Difficult/Very difficult compound-option MCQs (stricter hardOk gate, flagged hard:true); the importer keeps their level outside the 40/40/20 quota — why: owner asked for a block of hard items; mock papers still draw 40/40/20.
- generate-exam-items.mjs --upgrade/--trim CCE/OSCE rewrites are OFF: importer ignores replaces_scenario files unless EXAM_UPGRADES=1; new stations 3–5 tasks — why: owner (1 Dec 2026) wants the original CCE/OSCE format kept.
- Presentation worklist puts numbers in drafts/ai-generated/priority.json first — why: owner-chosen chapters get written next.
- Guides and the 200 decision pathways: list in src/lib/pathways.ts (built by scripts/build-pathway-list.mjs from the pathway catalogue guide), pages written only by scripts/generate-guides.mjs (checkPage gate: required sections, no brands, no unsafe markup; guides backed up to drafts/chat-extracts/guides-backup and never replaced by shorter text) into public/pathways and public/chat-guides; run scripts/build-pathway-index.mjs after writing so /pathways greys out unwritten ones — why: bundle-free, zero runtime AI, content stays flagged unreviewed.
- FPS practice stations belong to the FPS chapter (Psychiatry & Mental Health in Book), not Exam Studio — why: owner placement (1 Dec 2026).
- Drug Safety and Lifestyle guides: scripts/build-drug-safety.py and build-lifestyle-guide.py turn PDFs in drafts/chat-extracts/raw into public/chat-guides, linked from Therapeutics — why: deterministic, bundle-free.

- Highlighting in src/lib/highlight.ts (shared); tab-N colours from src/lib/tabColors.ts; PW#/G# computed from list order — why: one scheme, stable numbers.
- GP Aids: src/lib/gpAids.ts (tested), /gp-aids — why: static, zero runtime AI.
- EMQ sets carry question_type + lead_in, rotating ~85% diagnosis/investigation/management and ~15% other domains (EMQ_ROTATION); mixed sets rewritten via --emq-fix; existing sets get lead-ins via generate-exam-items.mjs --emq-leadin (emq-leadin-*.json, merged by importer) — why: owner says EMQs ask diagnosis, investigations and management.
- MCQ/EMQ stems 35–50 words, results allowed, never a diagnostic giveaway (giveaway check), via --emq-trim/--mcq-trim — why: owner.

- Telehealth guides: scripts/build-telehealth-guide.py (owner DOCX → public/chat-guides) — why: deterministic.
- Emergencies in Primary Care: see public/emergency/AGENTS.md — why: no renumbering, bundle-free, zero runtime AI.
- /reference-updates: owner yearly reference scan from citation-flags.json — why: zero runtime AI.
- Illustrated procedures: see public/procedures/AGENTS.md.
- Medical Pronunciation guide: scripts/build-pronunciation-guide.py (owner PDF → public/chat-guides/medical-pronunciation.html), linked from History Taking — why: deterministic, no S renumbering.
- PDF chapters: scripts/build-pdf-chapter.py → public/chat-guides; pictures in src/assets/chapters — why: deterministic.
- Page 1: Step 1 then Step 2; variant ddx on ddx page — why: owner.

- CBD cases: see src/components/studio/AGENTS.md.
- New guides/CBD ratings/quality scans: see src/lib/AGENTS.md.
- Concealment: conceal-station-briefs.mjs → conceal-*.json → apply-concealment.py (keeps original_*) — why: owner standard, IDs/marking unchanged.
- Procedure delete: owner soft delete, content_overrides kind "procedure" — why: restorable, no renumbering.
- Book chapters numbered as rendered; imaging inside pathology; EBM own chapter (owner 6 Dec) — why: links stable.
- Sheets use SheetNav.tsx top/bottom; AI-drafted banners hidden (owner reviews) — why: owner 6 Dec.
- Readers: no unwritten topics/empty picture slots; S254→atlas; Genetics→genetics-master — why: owner 7 Dec.
- Exam patients are named at load time by src/lib/patientNames.ts (seeded by item ID, display-only; stored items, IDs and keys unchanged; titles and already-named patients untouched) — why: owner 9 Dec 2026 wants names, not "a man/woman".
