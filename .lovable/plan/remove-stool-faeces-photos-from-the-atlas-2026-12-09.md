# Remove stool (faeces) photos from the Atlas

## What changes
On the Atlas page (chapter 56, S254), remove the section "3. Atlas of stool colour, consistency and abnormal findings" with all 19 of its stool pictures, their names and captions. Also remove any other stool photo found elsewhere on the page during a visual check. All other pictures and plate numbers stay as they are.

## Check
Open the Atlas on desktop and phone: no stool photos, no empty picture boxes or leftover headings, every other picture still loads.

## Technical details
- New idempotent script `scripts/remove-atlas-stool.py` on `public/chat-guides/clinical-picture-atlas.html`; backs the page up once to `drafts/chat-extracts/guides-backup/`, removes that section's heading and figure blocks.
- Small test asserting the stool section and its pictures are gone and the remaining image count is 241 minus the removed ones.
