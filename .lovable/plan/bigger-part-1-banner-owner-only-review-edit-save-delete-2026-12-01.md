# Bigger Part 1 banner + owner-only Review / Edit / Save / Delete

## 1. Part 1 banner (Book page)
- Replace the plain "Part 1 – Patient Presentations" heading with a large coloured banner panel, styled like the Part 2 Exam Studio panel (dark green / rust family, no yellow).
- Title: "Part 1 – Patient Presentations & Clinical Aids".
- Subtitle chips: Presentations · History Taking · Physical Examination · GP Aids · Clinical Guidelines · Decision Pathways · Care Plans · and more — each chip jumps to its chapter.
- Give Parts 3 and 4 the same banner style so all Parts match.

## 2. Owner-only editing toolbar
Shown on every presentation sheet (P#), condition sheet (C#), skills/reference guides (S#), clinical guidelines, pathways, GP Aids, history and examination pages.

Toolbar buttons:
- **Review** — mark as Reviewed / Needs work, with a note (replaces the "AI-drafted, unreviewed" label once reviewed).
- **Edit** — opens the page text in an editor beside the sheet.
- **Save** — stores the edited version; visitors then see the edited version.
- **Delete** — hides a poor-quality page (shown as "Coming soon" in the Book); can be restored later.

Who sees it: only the owner account (docpkgj777@gmail.com) after signing in. Subscribers and visitors never see the toolbar, and the server refuses any save/delete from anyone else.

## Technical details
- Enable Lovable Cloud. Owner sign-in page `/owner` (email sign-in); owner role in a separate `user_roles` table with `has_role()`; only the owner's account is granted `admin`.
- Table `content_overrides` (kind, key, status, review_note, body, deleted, updated_at). RLS: public select of published overrides; insert/update/delete only `has_role(auth.uid(),'admin')`.
- Static files in public/ stay unchanged (byte-preservation rule); pages load the static file, then apply any override (edited body, review status, or deleted → "Coming soon"). Book greys out deleted items.
- Shared `OwnerToolbar` component + `useIsOwner()` hook; editor edits the sheet JSON (P#/C#) or HTML (guides, pathways, GP Aids, exam pages) with validation before save.
- Zero runtime AI; only database reads/writes.
- Test: owner check rule and override-merge rule.
