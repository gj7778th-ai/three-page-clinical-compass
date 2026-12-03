# Give editors access

## What changes for you
- Owner dashboard gets an "Editors" panel: type an editor's email (they must have created an account first), press Add; a list shows current editors with a Remove button.
- Editors, once signed in, see the same review tools you see on every sheet: Edit, Save revised by, Review, Highlight, Update check, reviewer notes and the review log.
- Only you (owner) can: delete or restore sheets, add/remove editors, see subscriptions and payments.
- Each saved revision records who made it (editor or owner) so you can check their work.
- Visitors still see only "Report inaccuracy".

## Technical details
- Use the existing `app_role` enum value `moderator` as "editor" (no enum change).
- Migration:
  - Security-definer `public.is_editor(uid)` = has_role admin OR moderator.
  - `content_overrides`: INSERT/UPDATE/SELECT-all use `is_editor`; DELETE stays admin only. Add trigger blocking non-admins from setting `deleted = true`.
  - `presentation_review_log`: SELECT/INSERT/UPDATE use `is_editor`; DELETE admin only; add `author_id uuid default auth.uid()`.
  - Admin-only security-definer RPCs `add_editor(email)`, `remove_editor(uid)`, `list_editors()` (looks up auth.users by email inside the function; never exposed directly). Grants to authenticated.
- `src/lib/owner.ts`: add `useRole()` returning `'owner' | 'editor' | null` and `useCanEdit()`; keep `useIsOwner()` for owner-only parts.
- Swap `useIsOwner` → `useCanEdit` in sheet routes and `OwnerToolbar`/`ReviewLog`; hide Delete button unless owner.
- `src/routes/owner.tsx`: Editors panel (owner only); editors reaching /owner see review tools but not panel/payments.
- Record rule in AGENTS.md; test for role helper.
