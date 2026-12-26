# Picture tools on every page, then the queued fixes

## What is wrong now (confirmed in the code)

1. Physical examination sheets carry two add buttons. The top one ("+ Add examination pictures") saves to that sheet only. The lower one ("+ Add pictures to Clinical examination and signs") saves to a collection shared by almost every examination sheet, so a hip picture also shows on knee, ankle and foot.
2. The Edit / Upload / Draw / Build by Lovable / Hide bar on an existing picture only appears when a mouse pointer moves over the picture. On a phone or tablet there is no pointer, so the bar never appears.
3. The "+ Add picture" button is skipped on many pages:
   - sections on examination sheets, signs, condition sheets, GP aids, reference pages and care plans (their section boxes are built differently from presentation sheets, so the scanner passes over them);
   - pages with no section headings (posters, templates, library) get one button at the very bottom only;
   - Book, Atlas, Contents, Symptoms and Exam Studio are switched off entirely;
   - on presentation sheets only History, Examination and Investigations have a button.

## Part 1 - Picture fixes (built first)

### A. One upload = one examination sheet
- On each physical examination sheet, the shared-collection add button is removed. The sheet keeps its own "+ Add examination pictures" button, which saves to that sheet alone.
- The shared collection can still be added to from the Clinical plates page, where it is clearly labelled as a collection shown on many sheets.
- Pictures already added through the shared button stay where they are. Each one gets a "Move to this sheet only" button for the owner, so a hip picture can be pulled out of knee, ankle and foot without re-uploading. Nothing is deleted automatically.
- Same check for guide pages that show a shared collection: the add button there is labelled with the collection name and the words "shown on every page using this collection".

### B. Picture tools that work on phone and tablet
- Every picture gets a small, always-visible "Edit picture" tab in its top-left corner for the owner and editors (readers never see it). Tapping it opens the same tool bar as today: Edit, Upload / paste, Draw / label / erase, Build by Lovable, Hide / Show, Original.
- Mouse hover keeps working on desktop.
- Tapping the tab never follows the picture's link or opens the enlarged view.
- The editor window fits a phone screen (tool buttons wrap, canvas scales to the width, Save stays reachable).

### C. "+ Add picture" on every reading page
- The scanner recognises every section box style, so each section on examination sheets, signs, condition sheets, GP aids, reference pages, care plans, emergency sheets, ECG chapters, pathways and procedures gets its own small "+ Add picture" button at the end of the section.
- Pages without section headings (posters, templates, library) get one at the top of the content and one at the end.
- Exam Studio: every question and station gets an owner "+ Add picture" button (not only those flagged as missing a picture); pictures stay hidden text-free until submit as per the concealment rule.
- Presentation sheets keep the small-picture rule (no posters, capped height); the button is extended to every step, still small.
- Index pages (Book, Atlas, Contents, Symptoms) stay without add buttons - they are lists, not content. Existing pictures on them still get the Edit tab.
- Readers continue to see only filled pictures; no empty boxes anywhere.
- Hidden Parts 4 and 5 are not opened or changed; only the shared tools reach them.

### D. Checks before reporting
- Signed in as owner, on phone width (474 px) and desktop: one page of each type - presentation, examination sheet (hip then knee), guide, emergency sheet, ECG chapter, pathway, care plan, sign page, poster, Exam Studio question.
- For each: Edit tab opens, a test picture uploads, shows only on that page, can be drawn on, hidden, shown and deleted. Test pictures are removed afterwards.
- Signed out: no tabs, no buttons, no empty boxes.
- Existing picture tests updated and run.

## Part 2 - Queued fixes, in this order (after Part 1)

1. Step 1 arrows: red arrow level with the RED box, green arrow pointing down directly under the GREEN / well box, desktop and phone.
2. Opening wording as in the clinical pathways ("Step 1A - Patient looks well (history first)", "Step 1B - Patient looks unwell (ABCDE first)") under "Look at the patient"; the three opening questions moved into Step 1A exactly as you wrote them; the adaptive problem-specific question stays as question 4 in Step 2A.
3. Domains box collapsed by default, opened by its arrow only.
4. Hidden internal tag and remaining "ISCE" / "AMC OSCE" wording changed to OSCE and AMC Clinical.
5. Finish the saved uploads: Clinical Signs chapter with its pictures (including the blue dot sign), Genetics, EBM / Medical Statistics, diet / exercise / rehabilitation links, both DSP documents in the Centrelink guide, foetal monitoring clean-up - all text kept, only prompts removed.
6. Treatment of conditions on all 1,876 Type A presentations: add every differential and not-to-be-missed condition that has no treatment entry (masquerades skipped), existing entries untouched, chapter by chapter starting with diarrhoea / gastrointestinal, each batch checked against Australian sources and reported with counts.

Nothing is published automatically.

## Technical details
- `src/routes/exam.$slug.tsx`: pass a flag to `ClinicalPlates` to omit the `added:<group>` Space button; keep `Space page=/exam/<slug> k=added:exam`.
- `src/components/ClinicalPlates.tsx`: `allowAdd` prop (true on `/clinical-plates`, false on exam sheets; labelled on guides); "Move to this sheet only" re-keys the `picture_overrides` row from `/clinical-plates` + `added:<group>#n` to the current page's `added:exam#n` (update, not delete + insert).
- `src/components/PictureTools.tsx`: render a persistent per-picture tab (portal, positioned from `getBoundingClientRect`, refreshed on scroll/resize/mutation via one rAF-throttled pass with IntersectionObserver so only on-screen pictures get tabs); add `pointerdown`/`click` path alongside `mouseover`; `preventDefault` + `stopPropagation` on the tab.
- `src/components/PictureSpaces.tsx` (`HeadingPictureSpaces`): accept `section.sec` without `.sec-b` (append to the section), drop `!h.closest("section.sec")` only where no space was already placed for that section, add top-of-content space for heading-less pages, narrow the route exclusion to index/account pages, extend `/p/` to all steps with existing key names kept (`space:history`, `space:examination`, `space:investigations`, `space:office-tests`) so saved pictures stay attached.
- `src/components/studio/ExamPictureSpace.tsx` + `src/routes/exam-studio.tsx`: owner add button on every item, keyed by item id.
- `src/components/DrawCanvas.tsx`: phone layout only; no tool changes.
- No database changes; existing policies on `picture_overrides` and the `guide-pictures` storage folder are unchanged; add stays owner-only, edit stays owner/editor.
- Tests: extend `src/test/pictureVisibility.test.tsx`; Playwright scripts under /tmp/browser.
