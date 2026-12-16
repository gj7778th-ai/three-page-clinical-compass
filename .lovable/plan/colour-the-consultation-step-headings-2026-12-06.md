# Colour the consultation step headings

## What changes
In "The Art of Consultation in Medicine", section 4 "The complete consultation pathway" currently shows the 12 steps as plain lines, with each step number stuck to the end of the previous line (e.g. "Review records…02").

- Show the 12 steps as a tidy numbered list of step cards at the start of the chapter's process section.
- Each step name (Preparation, Initial assessment, Establish rapport, Identify the agenda, Explore the problem, Clinical examination, Clinical reasoning, Explanation, Shared management, Preventive care, Safety netting and closure, Documentation and continuity) becomes a bold coloured subheading with its number in a coloured circle; the one-line description sits underneath in normal text.
- Colours follow the app palette (navy, teal, forest green, mint, rust, orange; no yellow, no red so nothing looks like a warning). Steps are grouped by phase so the colour changes as the consultation moves on: start (1–4), assess (5–7), explain and manage (8–10), close (11–12).
- The later numbered section headings that match these steps (sections 5–11, 17–18, 20–21 and Part VII) get the same phase colour, so readers can link each step to its detailed section.
- No wording is changed or removed; works on phone and desktop.

## Technical details
- Edit `scripts/build-consultation-chapter.py` so the pathway block is emitted as `<ol class="ac-steps">` with `<li class="ac-step ac-phase-N"><span class="ac-num">NN</span><h3>Step</h3><p>desc</p></li>`, and tag matching H2s with `ac-phase-N`; regenerate `public/chat-guides/art-of-consultation.html` (deterministic, byte-preserving text).
- Add the `.ac-steps`/`.ac-phase-*` styles to the guide stylesheet in the same script (or `src/styles.css` guide section).
- Check the page at 390px and 1280px.
