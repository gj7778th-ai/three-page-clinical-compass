# Beautify the About GP Atlas blurb and Foreword page

## What is wrong now
The blurb and foreword both sit inside the presentation-sheet frame, which is a fixed landscape page with tiny 7.2pt text and anything past the page edge cut off. That is why the blurb looks incomplete (its lower part is hidden) and the text is small, especially on a phone.

## What will change
- Both sections become a normal, scrolling reading page, so every paragraph of the blurb and foreword shows in full.
- Larger, comfortable reading text (about 17–18px body, generous line spacing), narrower reading column.
- Blurb: a coloured banner opening with "GP ATLAS", the tagline and the motto; "Who is GP Atlas for?" as tick-style chips; the eight "What awaits you?" features as coloured cards in two columns (one column on phones), with the exam list shown as a neat grouped list; closing call-to-action banner.
- Foreword: elegant title with a short opening quote-style intro, the Clinical Team signature, then each notice (currency of evidence, clinical judgement, procedures/supervision/rescue, copyright) in its own softly coloured, clearly headed box.
- Section dividers and a small "contents" strip at the top so readers can jump to About, Foreword or Notices.
- Same wording as now, no text removed; colours from the existing theme.

## Technical details
- `src/routes/foreword.tsx`: drop the `sheet` / `sheet-title` classes; use a `max-w-3xl` article with Tailwind prose-like spacing and theme tokens (primary, sec-green, sec-orange, sec-red, card, muted).
- Copy/print protections stay as they are elsewhere; no logic changes.
- Check at 1280px and a phone width that all text, including the final banner and copyright notice, is visible.
