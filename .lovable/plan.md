# Fix the opening chapter: The Art of Consultation

## What is wrong now (checked in the chapter file)
- Tables were flattened when your text was imported: the SOCRATES table (and other tables like the questioning-styles table) shows every cell as its own line — "S", then "Site", then "Where exactly is the pain?" — leaving a long, empty-looking column and making the chapter far longer than it should be.
- Headings, sub-headings and key words are plain black text, not bold and coloured.
- The chapter shows two "Contents" lists (your full article, then the short summary added after it), which is confusing.
- Only 2 real tables exist; the rest of the tabular material is broken into lines.

## What will change
1. Rebuild every flattened table from your original text as a proper horizontal table (e.g. SOCRATES: Letter | Meaning | Suggested question on one row each). Wide tables scroll sideways on phones instead of squeezing text into a vertical line.
2. Short label/answer pairs (e.g. "Site — Where exactly is the pain?") sit on one line, with no wasted space.
3. All headings and sub-headings: bold and coloured (purple chapter parts, deep green section headings, no yellow). Key words such as framework names (SOCRATES, ICE, SPIKES, BATHE, teach-back, safety-netting) shown bold and coloured.
4. One Contents list at the top covering the whole chapter; the short summary kept in full under its own heading at the end.
5. No text or pictures removed — every word of your article stays; only layout changes.

## Check
- Open the chapter on desktop and phone and confirm the SOCRATES table reads across, headings are coloured, nothing overlaps.
- Existing test that compares the chapter against your source text must still pass (proves nothing was cut).

## Technical details
- Source: drafts/chapter-sources/art-of-consultation.txt → scripts/build-consultation-chapter.py → public/chat-guides/art-of-consultation.html.
- Add table detection to the builder: a "header row" line followed by repeating groups of N short paragraphs becomes a <table>; wrap tables in an overflow-x container with min cell widths and word-break: normal.
- Add chapter CSS for h2/h3 colours and a keyword highlighter (reuse src/lib/highlight.ts colour scheme).
- Merge the supplement's Contents into the main one; keep all supplement text.
- Run scripts/test_owner_chapters.py.
