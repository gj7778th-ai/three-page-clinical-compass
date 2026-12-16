# Single-use free-access codes

## What you get
- **Owner dashboard → Free access codes**: a "Create code" button. You pick how long access lasts (1 month, 6 months or 1 year, default 1 year) and an optional note (e.g. who it's for). It shows a code like `VITA-7KQ3-M9XP` once, with a Copy button.
- A list of codes you've made: note, length, created date, and whether used (by which account, when). You can cancel an unused code.
- **Subscribe page and My account**: a "Have a free-access code?" box. A signed-in reader enters the code; it works once only, and their account gets full subscriber access for the chosen time with no payment.
- My account shows "Free access until <date>". When it ends, they see the normal Subscribe option.

## Rules
- Each code works once, for one account, and can't be reused or shared after use.
- Codes are hard to guess (random, 8 letters/numbers) and stored scrambled, so even the database doesn't show usable codes.
- Only the owner can create, see or cancel codes.
- A reader who already has a paid subscription is told they don't need the code (code stays unused).

## Technical details
- Migration: `access_codes` (id, code_hash, months, note, created_by, created_at, cancelled_at, redeemed_by, redeemed_at; RLS admin-only) and `free_access` (user_id, code_id, starts_at, ends_at; users read own, admin reads all).
- Server functions (requireSupabaseAuth): `createAccessCode` (admin check, returns plaintext once, stores SHA-256), `redeemAccessCode` (hash lookup, atomic update where redeemed_by is null and not cancelled, inserts free_access), `cancelAccessCode`, list for owner.
- `useSubscription`/`isActiveSub`: treat a current `free_access` row as active, so Exam Studio, Subscribe and My account all unlock without other changes.
- Tests: code works once, cancelled code fails, access ends on the end date.
- Rule recorded in src/lib/AGENTS.md; memory note for the owner rule.
