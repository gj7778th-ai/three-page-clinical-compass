# Rebuild the Cannabis Top 10 Indications chapter

## Why it looks poor now
The current page was made from the PDF printout of the chat: every printed line became its own giant heading, and the tables (indications, doses, interactions) were broken into loose lines. Your upload `Medicinal_Cannabis_Compendium_10_Indications.zip` contains the same ChatGPT chapter as clean, structured text with all 15 sections and 26 proper tables.

## What the new chapter will look like
- Title banner with the subtitle, then a clickable contents list of the 15 sections.
- Section 1: the ten indications as a colour-graded evidence table (established / supported / limited / investigational).
- Sections 2–3: cannabinoids and preparations as clean tables, formulation strengths and TGA categories in boxes.
- Section 4: each of the 10 indications as its own card — evidence badge, preferred product type, starting dose, titration steps shown as a step ladder with arrows, maximum dose, monitoring and stop rules.
- Sections 5–11: master dose table, dose calculation worked examples, routes, contraindications, adverse effects (cannabinoid hyperemesis in a warning box), interactions table, Australian and Victorian prescribing and driving rules.
- Sections 12–14: consultation pathway as a cascade, checklist as tick boxes, safety-netting box.
- Section 15: references.
- Your 31 pictures from the current page kept, placed under their matching sections.
- Coloured keywords in the house style (no yellow), readable on phone, prints cleanly.

## Wording
Every word of your chapter kept; only formatting changes. Brand names (Sativex, Epidyolex, Marinol, Cesamet) replaced by generic names (nabiximols, cannabidiol oral solution, dronabinol, nabilone), per your rule.

## Technical details
- New deterministic script `scripts/build-cannabis-chapter.py`: markdown → styled HTML into `public/chat-guides/cannabis-ten-indications.html` (same URL, S number and Book link unchanged); old page backed up to `drafts/chat-extracts/guides-backup/`.
- Test: every 3+ word line of the source present (after brand substitution); all 31 images retained; no stray `<h1>` lines.
- Browser check on desktop and phone.
