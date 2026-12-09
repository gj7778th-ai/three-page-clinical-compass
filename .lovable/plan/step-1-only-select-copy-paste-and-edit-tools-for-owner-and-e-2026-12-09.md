# Step 1 only: Select, copy, paste and edit tools for owner and editors

Everything else (chapters, atlases, apps, picture-heavy chapters) waits. After this step I stop and ask you what to do next.

## What you will get

1. **Select and copy everywhere** (owner and editors only)
   - Select text with the mouse, Ctrl+A, Ctrl+C, Ctrl+X, Ctrl+V, right-click and Ctrl+P / Print work on every page.
   - Selected text is clearly highlighted.
   - Public readers keep the current protection (no copying, no right-click, no printing).

2. **Selection toolbar** (owner and editors only)
   - When you select text, a small bar appears: Copy, Edit here, Print selection.
   - "Edit here" opens the page editor at that spot.

3. **"Edit on page" on every sheet type**, not just reference and guide pages
   - Presentations (P sheets), pathways, emergencies, care plans, GP Aids, examination sheets and Book chapter intros.
   - Toolbar: bold, italic, headings, normal text, bullet and numbered lists, text colour, paste (keeps text, strips messy formatting), undo, redo.
   - Save, Cancel, Restore original. Saves are kept separately, so the original can always be brought back.

4. **Delete / Restore** button beside Edit on each sheet (soft delete, restorable, numbers never change).

## Check
- Signed out: protection still works, no edit buttons.
- You sign in after publishing and try Edit, Save, Restore once (I cannot sign in as you).

## Technical details
- Extend `ReadingGuard` in `src/routes/__root.tsx` and `src/lib/readingProtection.ts`: privileged users skip all key/contextmenu/print blocks; add paste handling inside the editor (plain-text/safe HTML sanitising).
- New `SelectionToolbar.tsx` mounted in root for privileged users.
- Reuse `src/components/PageEditor.tsx` (`content_overrides`, keyed by kind + item key) in `p.$num.tsx`, `pathways.$slug.tsx`, `emergency.$id.tsx`, `care-plan`, `gp-aids`, `exam.$slug.tsx`; rendered override replaces base HTML when present.
- Soft delete via existing `content_overrides` deleted-kind pattern; owner-only, RLS unchanged.
