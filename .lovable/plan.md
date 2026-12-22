# Exam Studio fixes from our chats, then the History chapter

## What I checked today

- Exam Studio question cards: after "Check answer" only the correct option turns green; a wrong choice is not shown in red. The KFP practice page already shows red and green.
- The Materials tab on stations is built only from the short opening scenario. The staged findings each station already holds (observations, results, further history) are shown under each task, not in the Materials tab. Pictures (ECG and scan exhibits) sit outside the tab.
- The original CCE bank has 503 stations, each with its own staged findings. 201 decision pathways exist as pages.
- The History Taking chapter still says "Always execute SOCRATES first"; the approved general-questions plan was never applied.

## Part 1 — Answer colours (two-step, your option B)

1. Clicking an option only selects it (neutral highlight); the choice can be changed.
2. On "Check answer":
   - correct choice turns green;
   - wrong choice turns red and the correct option turns green;
   - other options stay neutral and locked.
3. Same rule on MCQ, KFP (multi-select: missed correct options also green), EMQ cases, the SAMP tab and the review screen of mock papers. Each option also gets a tick or cross so colour is not the only signal.
4. Scoring, saved progress and item numbers are unchanged.

## Part 2 — Materials tab with real exam material

1. The Materials tab gathers everything the case already holds, in order, released stage by stage so nothing is shown before its task:
   - Observation chart (pulse, blood pressure, respiratory rate, oxygen saturation, temperature, glucose, conscious state)
   - Pathology results as a table: test, result, reference range where the case gives one, high/low flag
   - Imaging and other reports: test, findings, conclusion
   - Pictures and tracings (ECG, X-ray, clinical photo) inside the tab, zoomable
   - Further history and collateral (letters, discharge summaries, medicine lists)
2. Applies to CCE, OSCE, SCA, StAMPS, CBD, PESCI, SOO and SAMP.
3. Concealment stays: nothing that names the diagnosis, the marking points or the patient script appears before submission; review-only scans stay hidden until then.
4. Where a case has no such material in its own text, the tab says so plainly rather than showing made-up results.
5. Second pass, for stations that stay thin: write case-matched results and reports with the development-time writer you approved, in small batches, each checked against the station's diagnosis and answer key, stored in a separate file so the original stations stay untouched. I will give you the count of thin stations before starting this pass, as it is the only step here that uses writing credits.

## Part 3 — Tidier, better-looking Exam Studio

1. Smaller heading area; Masterclass, CBD Marking Guide, Timed Mock Exams and My Progress move to one slim row.
2. "Banks by exam" becomes a compact exam picker with an expandable details panel.
3. Format tabs grouped in three rows:
   - Written: MCQ · EMQ · KFP · SAMP
   - Clinical stations: CCE · OSCE · StAMPS · SOO
   - Case discussions and interviews: CBD · PESCI
4. One search box with small filter pills (topic, difficulty, task, status) instead of six dropdowns.
5. Question cards: larger line spacing, options as padded cards with letter badges, explanation and safety note in their own panels. Dark green and rust accents, no yellow.
6. Works on phone width without sideways scrolling.

## Part 4 — Decision cases from the pathways

1. New standalone questions drawn from the pathways' branch points: first and foremost step, next step, next best test, immediate management, where the patient should go.
2. No links, badges or pathway names on the question; neutral titles; named patients; 45–95-word stems; five similar-length options.
3. A "Decision steps" choice in the task filter.
4. First batch of 40 across emergency and acute topics, through the existing writer and quality gates, added to the bank without changing existing item numbers. More batches on your word.

## Part 5 — History Taking chapter (plan already approved)

1. "General questions for any history" section.
2. "Choosing the right framework": DETAILS for non-pain symptoms; SOCRATES and PQRST for pain only; the complaint-specific frameworks, each spelled out with example questions.
3. Replace "Always execute SOCRATES first" with listen first, judge urgency, then choose the framework. All other chapter text kept.

## Checks before I report

- Tests for the answer colours, the staged release of materials (no early reveal), the new task filter and the History chapter.
- Screen checks at desktop and phone width on one item of each format.
- Full test run; the four older failures (three Part 5, one asthma poster) are reported, not hidden.
- Nothing published.

## Needs your decision (not changed in this plan)

- Subscription page: it shows two plans, Introductory $200 and Standard $500. Your earlier message asked for tiers at $200, $350, $200 and $150 (including Exam Studio Full and PESCI only). Tell me which to keep and I will change the page.

## Technical details

- Answer colours: `CardBody` in `src/routes/exam-studio.tsx`, EMQ select styling there, `CcfpPractice.tsx`, `exam-studio_.mock.tsx`; one shared option-tone helper reused by `KfpPractice.tsx`.
- Materials: extend `src/lib/caseMaterials.ts` with a parser that sorts stage `disclosure` text into observations / pathology / imaging / collateral; `StationCaseTabs.tsx` renders typed panels and embeds `StationExhibits`; `StationPlayer.tsx`, `OriginalStation.tsx`, `StampsPlayer.tsx`, `CbdPlayer.tsx` pass cumulative stages up to the current task. Bank files unchanged; authored extras in `public/exam-studio/materials-extra.json`.
- Layout: `src/routes/exam-studio.tsx` only; filter state and URLs unchanged.
- Pathway cases: `scripts/generate-exam-items.mjs` with a pathway source list, internal tag only (never rendered), loaded by `import-exam-studio.py`.
- History: fields in `src/data/pres/1957.json`, mapped in `src/lib/referenceChapters.ts`, rendered by `ReferenceChapter.tsx`.
- No database changes, no runtime AI.
