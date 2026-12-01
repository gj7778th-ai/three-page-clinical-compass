# Persistent chapter menu in the Book

## What you get
- On the Book page, a chapter menu that stays on screen while you scroll.
  - Wide screens: a slim column on the left listing Part 1–4 with every numbered chapter (including 68 Clinical Guidelines and 69 Pathways). Each Part folds open/closed.
  - Phones and narrow windows: a "Chapters" button fixed at the bottom; tapping it opens the same list as a panel.
- Clicking a chapter jumps straight to it and opens it; the chapter you are reading is highlighted as you scroll.
- A small search box at the top of the menu filters chapter names.
- Parts 3 and 4 appear in the menu only where they already appear (preview), matching the current hiding.
- Unwritten chapters show greyed, the same as in the Book list.

## Technical details
- src/routes/book.tsx: give every chapter section a stable anchor id (ch-<number>), built from the same numbering already computed there, so no numbers change. Wrap page in a two-column layout (menu sticky, top-4, own scroll, max-h screen) on lg+; bottom-sheet button below lg.
- New src/components/BookNav.tsx: receives the chapter list (number, title, part, written?), renders the menu, filters by text, highlights the active chapter via IntersectionObserver, and on click scrolls to the anchor and opens the chapter's collapsible.
- Chapter jump is also reflected in the URL hash (#ch-12) so a chapter can be linked and back works.
- Browser check: jump to a Part 1 chapter, chapter 68 and Part 2; check the phone panel.
