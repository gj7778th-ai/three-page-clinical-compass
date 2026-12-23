# Today's orders: build plan

Everything below comes from today's chat messages only. Nothing is taken from GitHub pushes. Nothing is published.

## Step 0: Clear the preview errors first

The latest check shows two faults that predate this work: the Procedures list page (a procedure without a link address) and one access test file. Both get fixed before anything else so every later step can be checked on screen.

## Step 1: History opening order (marked most important)

On every clinical presentation sheet the opening becomes:

1. "What brings you in today?"
2. "Tell me more about it."
3. "When did it start?" (acute) or "How long have you had it?" (chronic)

Then the tailored questions as now. The rule is saved to project memory so it holds from here on.

## Step 2: Assessment-type sheets

Visits that are not a symptom ("Doctor, I have come for a travel medical assessment", fitness, pre-employment, sports, diving, vaccination and similar) stop using the symptom layout. They get an assessment layout:

- Purpose of the visit and who requires it
- Questions suited to that assessment, with positive findings and what they mean
- Focused examination and its findings
- Risk assessment
- Decision and recommendation
- Documentation, follow-up and safety-netting

Differentials and medicine tables appear only where the sheet's own text already holds them. P numbers and existing wording are kept. A count of the sheets that move is reported.

## Step 3: Step 2B layout

Step 2B on the clinical sheets gets a cleaner layout: clear sub-headings, even spacing, readable tables on phone, no content removed.

## Step 4: Exam stations (CCE, OSCE, SCA, StAMPS, CBD, PESCI, SOO, SAMP)

- **Blank start every time.** Each attempt opens with empty answer boxes. Text saved in the browser from earlier attempts is cleared. Only scores stay for My Progress.
- **Prompts as bubbles.** The Prompt tab that can be opened before answering is removed. A prompt appears only when the candidate saves an answer that missed a checklist item. Up to three per task, one at a time, each only if the item is still missing. The hint is subtle and never names the diagnosis.
- **Open tasks, no giveaways.** The 78 stations whose task names the diagnosis or key finding are reworded as open questions (for example "Outline your assessment and immediate priorities"). Original wording is kept on file, IDs and marking unchanged, using the existing concealment route.
- **Crowded tasks.** About 170 CCE stations pack five or more items into one task. On screen each task shows a short open instruction; the items stay in the marking checklist, not in the task wording. Station files and task counts stay as they are, in line with the standing rule to keep the original CCE/OSCE format.
- **OSCE wording.** The two remaining "ISCE" mentions become OSCE.

## Step 5: One-line MCQ stories

About three in four original MCQs are under 30 words. The existing development-time lengthening tool brings them to 45–95 words in batches, with no giveaways. This is the only step that uses the writer and so costs credits; it runs last, a first batch of 200, and the count done and left is reported.

## Step 6: Pictures

- **Sharp when enlarged.** The viewer stops stretching pictures to 150% of the window. It opens each picture as large as it can go without passing its real size; + and − still work.
- **Diet and exercise chapter.** Pictures set to a medium, even size, never larger than their real size.
- **Blank placeholders.** Empty "Picture to come" boxes are hidden from readers.
- **Add a picture.** Owner and editors get an "Add a picture" space with a caption they can write and edit at the end of each section and each chapter, including procedure sheets. Existing edit, replace and delete tools stay.
- **Eyes covered.** Every photo of a real person without a cover gets a black bar over the eyes, across the Atlas, guides, uploaded plates and procedures. Photos where the eye is the clinical finding are listed for your decision instead of covered.

## Step 7: Genetic counselling chapter

Pedigree diagrams (autosomal dominant, autosomal recessive, X-linked, mitochondrial) with standard symbols and a key, plus cascade-testing algorithms, drawn as clean diagrams and placed in each genetics section that needs one.

## Step 8: Book chapters

- Chapters 54 (Imaging Results) and 55 (Pathology & Serology Results) fold into the main Pathology and Imaging chapter.
- They show "page not found" because only their titles were ever added, never any pages. Until you upload their text, they and the four other empty chapters are hidden from readers so nobody lands on an error.
- The stray "20." before "GP Domains & Consultation Checklist" is removed. The GP domains themselves stay.

## Step 9: New logo

The diamond emblem appears in the top-left corner of every page at 7 mm (about 26 pixels), replaces the old logo on the front, Atlas and Book pages, and becomes the browser-tab icon.

## Checks before reporting

- Tests for each rule: opening order, assessment layout selection, blank station start, prompt bubbles (max three, only after a missed item), no diagnosis in task wording.
- Screen checks at desktop and phone width on a clinical sheet, a travel assessment sheet, one station of each type, the picture viewer, the diet chapter, the genetics chapter and the Book list.
- A short report of what was done, counts, and anything left.

## Not included

- Subscription tiers ($200 / $350 / $200 / $150 asked earlier versus the two plans now shown): not in today's messages, still waiting on your decision.
- Text for chapters 54 and 55: needs your upload.

## Technical details

- Step 0: `src/routes/procedures.index.tsx` line 61 (optional `slug`), `src/test/roleAccess.integration.test.ts`.
- Step 1: `chronologyQuestion` in `src/lib/complaintQuestions.ts`, `secondQuestion` in `src/lib/masterTemplate.ts`, `MasterSheet.tsx`; memory `rules/history-sequencing.md` and index Core line.
- Step 2: new title group in `src/lib/mixedSheets.ts` (travel, fitness, pre-employment, sports, diving, vaccination), rendered through `MixedSheet.tsx`; derived at render time, no sheet files rewritten.
- Step 4: remove localStorage restore in `StationPlayer.tsx` (`gp_atlas_task_pad_v1_*`), `answerAutosave.ts`, `stationWorkingPad.ts`, with one-off purge of old keys; `CascadingPrompts.tsx` becomes a save-triggered bubble using `missedPoints`; update both practice and mock readers (gotcha 1); concealment via `conceal-*.json` + `apply-concealment.py`.
- Step 5: `generate-exam-items.mjs --lengthen`, importer unchanged.
- Step 6: `PictureLightbox.tsx` (cap at natural size), `public/chat-guides/lifestyle-diet-exercise.html` image sizing via its build script, `procedures.$slug.tsx` placeholder, `PictureSpaces.tsx`, eye-box list in `drafts/eye-boxes/review.json` extended.
- Step 7: static SVGs added to the genetics guide sources.
- Step 8: `src/lib/guideChapters.ts`, `chapters.ts` (`READING_HOME`), `ConsultDomains.tsx`; S numbers unchanged.
- Step 9: CDN asset pointer replacing `src/assets/vce-logo.png`, header in `__root.tsx`, `public/favicon.png`.
