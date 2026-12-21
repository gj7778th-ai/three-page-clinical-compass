# Consistent navigation on every GP Atlas page

## Goal
Provide clear **Back / Previous**, **Next**, **Back to chapter**, and **Back to Book** controls throughout the GP Atlas, without changing content, page formats, numbering or permissions.

## Confirmed current behaviour
- Presentation pages have Previous, Next and Back to chapter in their top bar, but no separate Back to Book control there.
- The shared sheet navigation used by guides, examination sheets and GP Aids already has neighbouring-page and Book links, but return labels vary.
- Some chapter-return links depend on the last chapter visited; a directly opened page needs a reliable destination too.
- Procedure pages have a chapter-return control but do not use the same shared sheet navigation.

## Implementation
1. Audit all GP Atlas reading pages and chapter/index pages, including clinical, mixed and non-clinical presentations, History Taking, Physical Examination, GP Aids, statistics, clinical guides, ECG, procedures, conditions and Exam Studio.
2. Standardise reading-page navigation at the top and bottom:
   - **Back / Previous:** the preceding sheet or article within its chapter.
   - **Next:** the following sheet or article within its chapter.
   - **Back to chapter:** the current page’s chapter or relevant bank/list.
   - **Back to Book:** the Book contents.
3. Keep Previous/Next visibly disabled at the first/last item rather than linking to an unrelated chapter. For standalone pages and chapter indexes, keep return controls and omit sequential controls where no ordered sequence exists.
4. Resolve chapter destinations from the page’s own membership where possible, with a safe Book fallback for direct links. Preserve stable identifiers and chapter anchors.
5. In Exam Studio, retain existing task/question controls and submission concealment. Add consistent page-return navigation without introducing a way to reveal answers or bypass submission.
6. Make controls wrap clearly on phone widths, with readable labels and no overlap with titles or editing tools. Retain existing reading formats and the new top banner.

## Technical details
Reuse and extend the existing shared navigation rather than adding a second competing bar. Use chapter/catalogue metadata and existing route lists for neighbours and destinations; handle hidden or inaccessible entries through existing visibility rules. No clinical JSON rewriting, database changes, AI model calls or changes to access controls.

## Validation
- Add tests for first/last items, direct-link chapter resolution, stable identifiers and visibility-aware neighbours.
- Click navigation on desktop and phone for representative clinical, mixed, non-clinical, history, examination, GP Aids, statistics, guide, ECG and exam pages; check accessible procedure/condition readers without changing permissions.
- Confirm Back to chapter lands in the correct chapter, Back to Book opens contents, and Previous/Next opens the correct neighbouring item.
- Check the latest build result, run relevant tests, record coverage and any inaccessible pages, and save approved changes in project history.

Do not publish or change unrelated course apps, subscription pricing, clinical wording or pictures.
