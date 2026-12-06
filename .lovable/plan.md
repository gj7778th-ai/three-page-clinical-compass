# Old chapters 61 and 62 in the presentation layout

Old 61 is "Symptom Assessment & Presentation Navigation" (opens the Symptoms Panel) and old 62 is "Body-System Assessment & Presentations Index" (opens the Presentations Index). Both now sit after Physical Examination, but they open as single plain index pages, unlike the other presentation chapters.

## What changes for you
- **In the Book**: each of the two chapters opens the way presentation chapters do, as a list of numbered presentation cards (P number, bold coloured symptom keyword, Type A/B/C badge) grouped under coloured sub-headings:
  - Old 61: symptoms A–Z, each card opening its presentation sheet.
  - Old 62: the 30 body-system groups as sub-headings, with their presentations underneath.
  - Presentations not written yet show greyed "Coming soon", like elsewhere in the Book.
- **On the two pages themselves** (Symptoms Panel and Presentations Index): same look as presentation sheets: breadcrumb (Book › Chapter › page), top and bottom "Back to chapter" and Previous/Next chapter buttons, bold coloured section headings, cards in place of the plain table, no highlight pills. Search stays.
- The examination-findings tables in the Index (finding, meaning, Sn/Sp/LR) stay in full and wrap properly on phones.
- No new clinical text is written. Every P/S number and link stays the same.

## Checks
- Open both chapters in the Book and both pages on desktop and phone; check that cards open the right sheets and the navigation buttons go to the right places.
- Update the chapter test if needed.

## Technical details
- `src/routes/book.tsx`: for the two LEAD chapters with ALT_PAGE slugs `symptom-navigation` and `presentation-index`, render P cards from `src/data/refs/contents.json` mapped through `presentationChapters` seq numbers (reuse KeywordTitle, TypeBadge, builtNumbers), instead of the single link card.
- `src/routes/symptoms.tsx`, `src/routes/contents.tsx`: wrap in ChapterNav-style breadcrumb/back/prev-next, convert the table to cards, use section heading classes.
- AGENTS.md: one line saying old 61/62 render from contents.json in presentation-chapter style, S numbers unchanged.
