# Plan: worked examples in every template, handbook inside the Teleconsultation chapter, Edit and Delete on every article

## What I found

- **Downloadable templates.** There are 37 files on the "Letters, reports and assessment templates" page: 26 professional correspondence, 3 WorkCover reports, 3 insurance assessments, 2 Centrelink assessments, 1 fitness assessment, 1 disputed capacity, 1 death certification. All are blank, with gaps such as [Name], [date] and empty lines.
- **Teleconsultation.** The chapter holds six separate articles. The main article is "Teleconsultation – Conducting, History, Remote Examination & Suitable Consultations". Your handbook uploads sit beside it as their own articles: "Teleconsultation Handbook – Essential Tasks & Quick Steps" (about 10,500 words) and "Telehealth Clinical Reference Handbook" (about 56,000 words). They are not inside the main chapter page. No new file came with this message, so I will use these earlier uploads.
- **Edit and Delete.** Some article lists in the Book already carry an owner "Hide" button, but not every list, and none has an "Edit" button beside the article name. Editing is only reachable after opening the article ("Edit on page").

## Part 1 — Fill every downloadable template with an example case

1. Keep each blank template exactly as it is.
2. Under it, in the same download, add a section "Worked example" with the whole template filled in for one fictional case: invented patient name, dates, employer, insurer, claim number, findings and wording, so the reader sees a finished letter or report.
3. One different example case per template (37 in total), matched to its purpose: for example a referral reply, an apology for an administrative error, a WorkCover progress report for a shoulder injury, an insurance report after a knee operation, a Disability Support Pension assessment, a fitness-for-work report, a cause-of-death certificate example.
4. Each example is marked "Fictional example for teaching – not a real patient". No real people, practices or claim numbers.
5. Medicines appear only where the template asks for current treatment, using generic names and doses checked against Australian references; nothing invented beyond the case story. Retired care plan item numbers are not used.
6. The templates page shows, next to each download, a short "Example case inside" line naming the case.
7. Check: open all 37 downloads, confirm the blank part is unchanged word for word and the example has no unfilled gaps left.

## Part 2 — Handbook inside the Teleconsultation chapter

1. Compare the uploaded handbook documents with what the app shows, and report any text that is missing; add it in full if so.
2. Place the handbook inside the main Teleconsultation chapter page as its own clearly headed part, after the existing chapter text, with a linked contents entry at the top of the chapter. Nothing in the existing chapter is removed or shortened.
3. Keep the handbook's own page address working so existing links and numbers stay the same; in the Book list it shows as part of the main chapter rather than a loose article.
4. Check on phone and desktop that the chapter opens, the contents link jumps to the handbook, and Previous/Next still work.

## Part 3 — Edit and Delete beside every individual article

1. Every article, guide, reference chapter, pathway, GP aid, care plan and examination sheet listed in the Book, the Guides page and chapter lists gets two small owner buttons beside its name:
   - **Edit** – opens that article straight into editing.
   - **Delete** – removes it for readers after a confirmation. It stays restorable with **Show**, so nothing is lost and no numbers change.
2. Inside each article, the top bar gets the same Edit and Delete buttons.
3. Only you (and editors for Edit) see these buttons. Readers and signed-out visitors see none, and deleted articles disappear from their lists, search and Previous/Next.
4. Check signed in as owner and signed out, on phone and desktop: buttons present on every list, Delete hides the article for readers, Show brings it back.

## Order and what is not touched

Order: Part 3, then Part 2, then Part 1. Exam questions, presentation sheets, pictures and subscriptions are not changed. Nothing is published until you say so.

## Technical details

- Templates: files in `public/downloads`, list in `public/downloads/templates.json`, built by `scripts/build-owner-resources.py`. Examples are appended by a new deterministic step from a reviewed examples file under `drafts/`, so a rebuild keeps them; `templates.json` gains an `example` field read by `GuideDownloads.tsx`. A test checks every blank template is a byte-exact prefix of its download and no `[ ... ]` or `____` gap remains in the example.
- Handbook: `public/chat-guides/teleconsultation-handbook.html` and `telehealth-clinical-reference.html` stay as files; `/guide/teleconsultation` appends them as sections fetched by HTTP (no bundle growth). `CHAT_GUIDES` order is unchanged so G numbers hold. Saved owner edits (`content_overrides`) for each slug continue to apply to its own section.
- Edit/Delete: extend `ContentListItem` (owner Edit link with `?edit=1`, Delete/Show using the existing `deleted` override) and wrap the article links in `book.tsx`, `guide.index.tsx` and chapter lists that are not yet wrapped; `PageEditor` opens in edit mode when `edit=1`. No schema change; existing access rules stay. Extend `contentVisibility.test.tsx`.
