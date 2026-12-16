# Chapter merges, renumbering and index keyword highlighting

## What changes for you
1. **Pathology + Imaging (54 into 55)**: becomes one chapter, "Choosing & Interpreting Pathology and Imaging". Pathology topics come first, then radiology. Narrow tables in that chapter are widened so they wrap properly on desktop and mobile.
2. **Chapter 58 into Clinical Guides**: its guides join the Clinical Guides chapter, which is split into two sub-headings: General guides and Specialty guides.
3. **Chapter 61** moves to sit right after the Physical Examination chapter. **Chapters 61 and 62** are shown as presentations (same sheet layout as other presentations) instead of guides.
4. **Atlases (65)**: the overlapping atlases are merged into one Grand Illustrated Atlas, with every unique picture and text kept. Topics with no picture get a reserved picture space.
5. **Chapter 66**: its loose items get tidy sub-headings. Chapter 17 inside it goes to its proper chapter, and chapter 18 goes into Emergencies in Primary Care.
6. **EBM 1–12** leave GP Aids (chapter 3) and join the Evidence-Based Medicine chapter, with duplicates removed.
7. **Renumbering**: once the moves are done, chapters are numbered again 1, 2, 3… with no gaps. Sheet numbers (P, S, C) and links stay the same, so nothing you saved breaks.
8. **Keyword highlighting in the chapter index**: in each chapter's list of presentations, the key symptom or sign in each title is shown in bold colour, e.g. "I have a **cough**". The colour follows the chapter's colour, with no pills.

## Checks
- Open the Book on desktop and mobile. Confirm the new chapter order and numbers, the merged chapters, the General/Specialty split, the atlas and the EBM chapter.
- Confirm the Back to chapter and Previous/Next links still point to the right place for moved sheets.
- Update and run the chapter tests.

## Technical details
- Chapter grouping lives in `src/lib/chapters.ts`. Merges change the chapter names and `GUIDE_HOME` and remap entries. Chapter display numbers are already computed from list order, so renumbering follows on its own. The P/S/C numbers, presentation-numbers.json and the routes stay the same.
- 61/62 as presentations: give their catalogue entries a presentation home and keep their IDs. Do not write any new clinical text.
- Atlas merge: consolidate the atlas lists in the chapter config and keep every picture. The "Create/upload picture" tab is a separate change-order item that stays on the roadmap.
- Index highlighting: add a helper in `src/lib/highlight.ts` that pulls the symptom or sign keyword out of the title (the text after "I have"/"my", or a matching symptom term). Use it in the Book chapter list with bold text in the chapter colour. Add a small test for the helper.
- Add the renumbering and highlighting items to roadmap.md. Record the merge rule in AGENTS.md (P/S identifiers are never renumbered).
