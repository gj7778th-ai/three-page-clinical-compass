# Add two full guides to GP Aids

## What you will get
Two new illustrated-style guides listed in the GP Aids chapter, each opening as a full, well-formatted page:

1. **Common Clinical Dyads, Triads, Tetrads, Pentads and Hexads in Medicine** (about 3,300 words, 200 combinations)
2. **Not-to-Be-Missed Clinical Clues to Serious Diseases** (about 7,200 words, including night pain, night sweats and chronic diarrhoea sections)

## Text rules
- Every word of the chapter text is kept, in the original order. Nothing is shortened or reworded.
- Removed only: your prompts to ChatGPT ("Night pain, sweats, diarrhoea chronic add these and rewrite full article", "Zip it."), ChatGPT's own replies to you ("I'll package the expanded chapter into a ZIP…"), and the ChatGPT page clutter (Log in, Sign up, ads, "ChatGPT is AI and can make mistakes", "Ask ChatGPT").
- The flattened tables (one cell per line) are rebuilt as proper horizontal tables that scroll sideways on phones.
- Headings, sub-headings and key words in colour and bold; no yellow.
- Contents list at the top with jump links.

## Where it appears
- GP Aids page: a new "Guides" group with two cards; each opens the full guide.
- Also searchable from Book search like other guides. Existing S numbers and links do not change.

## Checks
- An automatic word-for-word comparison confirms every source word (minus the removed prompts) appears in each page.
- Visual check on desktop and phone: tables horizontal, no overlap.

## Technical details
- New deterministic script `scripts/build-gp-aid-guides.py`: reads the two uploads (copied to `drafts/chat-extracts/raw/2026-12-05-gp-aids/`), strips a fixed list of prompt/chrome lines, reconstructs tables from the "No./column headers then cells" pattern using known column counts, writes `public/chat-guides/clinical-eponym-clusters.html` and `public/chat-guides/not-to-be-missed-clues.html`.
- Register both in `src/lib/chatGuides.ts` and add a guide-card list to `/gp-aids` (linking `/guide/$slug`).
- Test in the existing owner-chapter test suite: source words minus removed lines ⊆ output text.
- AGENTS.md line: GP Aids guides built only by this script.
