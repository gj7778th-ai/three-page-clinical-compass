# Complete the Not-to-Be-Missed Clinical Clues guide in GP Aids

The live guide currently skips section 5 (Upper gastrointestinal and pancreatic warning signs) and section 19 (Chronic kidney disease and glomerular disorders). Your new upload contains all 38 sections.

## Steps
1. Replace the stored source text for this guide with your new upload (all 38 sections).
2. Rebuild the guide page so sections 5 and 19 appear in place, with their tables, and the contents list shows all 38 numbered sections.
3. Remove only your prompts to ChatGPT and ChatGPT page clutter; keep every other word and table. The word-for-word check must pass before the page is written.
4. Keep the guide where it is in GP Aids (Guides section) and the same page address, so existing links still work.
5. Check the page on desktop and phone: all 38 sections, tables scroll sideways inside their box instead of breaking into vertical text.

## Technical details
- Source: copy `/mnt/user-uploads/.../Night_pain_sweats_duarrhiea_chronic_add_these_pasted-2.txt` to `drafts/chat-extracts/raw/2026-12-05-gp-aids/not-to-be-missed-clues.txt` (old copy backed up alongside).
- Rebuild with `scripts/build-gp-aid-guides.py`; extend its prompt-strip list only if the new file has new prompt lines.
- Output: `public/chat-guides/not-to-be-missed-clues.html`; no change to `src/lib/chatGuides.ts` or GP Aids page.
