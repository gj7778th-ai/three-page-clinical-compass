# Reviewer notes and review dates on presentation sheets

## What exists now
Each presentation already has a single one-line "Review note" (inside Edit) and a "Mark reviewed" button that stamps today's date. Each new note replaces the old one, and published notes can be read by visitors.

## What you will get
- An owner-only **Review log** panel on every presentation sheet, under your owner bar. Subscribers never see it.
- **Add review entry** form:
  - Review date (defaults to today, can be changed to a past date)
  - Clinical changes made (multi-line notes)
  - Follow-up checks needed (multi-line notes)
  - Follow-up due date (optional)
  - Tick box: "Mark sheet as reviewed"
- Entries are kept as a dated history, newest first. You can edit or delete your own entries, and nothing is overwritten.
- Saving an entry with "Mark sheet as reviewed" ticked updates the public "Last reviewed / Next review due" box, as Mark reviewed does today.
- Your Owner page gets a **Follow-ups due** list: sheets with a follow-up date that is overdue or due in the next 30 days, each linked to the sheet.

## Technical details
- New table `presentation_review_log`: id, presentation_number (text), reviewed_on (date), changes (text), follow_up (text), follow_up_due (date, nullable), created_at, updated_at.
- Row-level security: select, insert, update and delete only for users with the admin role (has_role check). No public read, so notes stay private. Grants for authenticated only.
- When "mark reviewed" is ticked, upsert content_overrides with status "reviewed" and reviewed_at = reviewed_on.
- New `src/components/ReviewLog.tsx` mounted in `src/routes/p.$num.tsx` (rendered only when useIsOwner); queries go through React Query and invalidate the log, override and follow-up keys.
- Follow-ups list added to `src/components/ReviewStatus.tsx`.
- The existing single review note stays as it is; old notes are not moved.

## Optional ideas
- Copy each existing one-line review note into the log as its first entry.
- Same review log on condition sheets, guides and GP Aids.
