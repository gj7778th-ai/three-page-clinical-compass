# Tidy headings and pictures in the Grand Illustrated Atlas

## What is wrong
On the Grand Illustrated Atlas page, the opening sentences were imported as one big heading per printed line, so a single paragraph shows as 8–10 separate large headings. The volume list ("1 General appearance… 100", "2 Head, skull…") was imported as a run of headings too, and pictures sit in between them, so heading lines appear scattered in groups between pictures.

## Fix
1. Join the broken opening lines back into normal paragraphs (same words, nothing removed).
2. Turn the volume list into one neat table: Volume, Specialty, Number of entries.
3. Keep each specialty's pictures together in one tidy grid directly under its own heading, with no stray heading lines inside the grid.
4. Keep the Dermatology Clinical Patterns posters, all pictures, the owner Hide/Restore buttons and the full-size view exactly as they are.
5. Check the page on desktop and phone.

## Technical details
- Edit `public/chat-guides/clinical-picture-atlas.html` via a small deterministic script that merges consecutive h1 fragments into `<p>`, converts the h2 inventory rows into a `<table>`, and wraps each section's images in one grid container.
- No wording changes; a word-count check before/after confirms nothing is lost.
