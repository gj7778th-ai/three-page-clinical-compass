# Plan: Merge the two entries in chapters 63 and 64

## What I found
Chapter 63 (Applying GP Domains in Clinical Practice) and chapter 64 (Using Clinical Guides in Complex & Remote Care) each show two entries when opened:
- an "📖 Open …" guide button, and
- an S-numbered card (S252 / S253) with the same title.

Both entries open the same page (the GP domains page for 63, the Clinical Guides list for 64), so readers see a duplicate.

## Change
- In each of these two chapters, show one combined card: "S252 · Applying GP Domains in Clinical Practice – full guide" and "S253 · Using Clinical Guides in Complex & Remote Care – full guide".
- The card keeps the S number and opens the same page as before. Nothing is lost.
- Apply the same rule to any other one-topic guide chapter where the button and the card lead to the same page (for example chapters 61 and 62), so the Book has no other duplicate pairs.

## Checks
- Open chapters 61–64 in the Book on desktop and phone: one card each, correct S number, link opens the right page.

## Technical details
- src/routes/book.tsx: when a chapter has an ALT_PAGE target and exactly one topic, skip the separate "📖 Open …" link and render the topic card with a "– full guide" suffix. S numbering in chapters.ts is unchanged.
