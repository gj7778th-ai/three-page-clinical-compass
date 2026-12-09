# Owner/editor editing tools + split the Diagnostic Imaging guide

## 1. Select, copy, paste, edit and save for you and editors
- Public readers keep today's protection (no select-all, no right-click, no copy).
- When you (owner) or an editor are signed in, protection switches off everywhere: text selection with visible highlight, Ctrl+A, Ctrl+C, Ctrl+X, Ctrl+V, right-click and print/save work normally.
- An **Edit** button on every chapter and guide page (starting with /ref pages and Clinical Guides) turns the page into an editable page: type, paste, delete, move text in place, with a small toolbar (bold, colour, heading, list, table row, undo/redo).
- **Save** stores your version as an owner edit; the original file stays untouched underneath. **Cancel** discards. **Restore original** brings back the file text. Saved edits show to all readers.
- Only owner/editors can save (database rules enforce it); delete/restore stays owner-only as now.

## 2. Split radiology guide (/ref/radiology)
- The "Diagnostic Imaging full guide" currently carries a large cannabis medicine section (cannabis plant types, cannabinoids, terpenes, heat activation, condition-wise guide) in the middle of the imaging text.
- Move that whole section, word for word, out of the imaging guide and append it to the Cannabis Medicine chapter as its own headed section (skipping anything already identical there, never shortening).
- The imaging guide keeps only imaging interpretation content; links and S numbers unchanged.

## 3. Check
- Signed out: copy/right-click still blocked. Signed in as owner: select, copy, paste, edit, save, reload shows the edit, restore works.
- /ref/radiology has no cannabis text; the cannabis chapter shows the moved section, on desktop and phone.

## Technical details
- Bypass in src/lib/readingProtection.ts and __root.tsx via useIsOwner (owner or editor); CSS user-select re-enabled under a privileged body class.
- In-place editing uses contentEditable on the rendered guide HTML, sanitised before save, stored in content_overrides (kind "ref"/"guide", key = slug); ref.$slug.tsx and guide route overlay the override.
- Split: one-off deterministic script cutting the cannabis block (approx. lines 266–3820 of src/data/refs/radiology.html, exact boundaries confirmed by headings) into public/chat-guides/cannabis-medicine.html; AGENTS.md rule added.
