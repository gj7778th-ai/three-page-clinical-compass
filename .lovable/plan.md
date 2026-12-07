# Genetics link, atlas clean-up and S254 merge

## 1. Genetics chapter link
- In the Book, the Genetics chapter's "full reading" button opens /guide/genetics-master (contents of the new 23-page chapter) instead of the 50-consultation page.
- The existing 18 S topic links stay as they are, so S numbers and old links keep working; the 50-consultation page stays reachable from the contents page.
- Check in preview that the Genetics chapter shows in the Book sidebar/chapter list and that the button opens the new chapter (desktop and phone).

## 2. Remove empty picture spaces in the atlases
- Picture slots that have no uploaded picture are no longer shown to readers: no empty box, no "picture to be added" caption, no blank gap.
- Plates with no picture at all lose their heading space and filler text too; plates with text worth keeping keep the text without the empty frame.
- Owner/editor upload tool stays: you still see the slots (marked "empty") so you can add pictures later, and an uploaded picture appears automatically.

## 3. Hide unwritten chapters and topics
- In the Book, grey "not yet written" placeholder entries are hidden from public readers; chapters with nothing written are hidden entirely.
- You (owner) still see them, so you know what is left. No renumbering: S/P numbers stay fixed, so a gap may appear in the sequence.
- Parts 4 and 5 stay on hold as before.

## 4. Merge S254 into the Grand Illustrated Atlas
- First step: confirm which topic S254 is and what it contains.
- Its pictures and text move into the matching sections of the Grand Illustrated Atlas (duplicates dropped, nothing else lost).
- The S254 entry stays and points into the atlas, so existing links still work.

## Technical details
- book.tsx: genetics "full reading" link slug -> genetics-master; Placeholder rendered only for owner/editor (useIsEditor/owner hook); chapters whose items are all placeholders hidden for public.
- Atlas HTML (public/chat-guides/clinical-picture-atlas.html and atlas pages) plus guide_pictures slots: renderer hides slots without an approved picture for readers; strip empty plate wrappers in the generator so rebuilds stay clean.
- S254 merge done in the atlas generator source, then rebuild; altOf/redirect keeps S254 link.
- Verify in browser (reader and owner), run guide/curation tests, record rule in AGENTS.md.
