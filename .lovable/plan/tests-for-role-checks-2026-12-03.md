# Tests for role checks

## What the tests prove
- A signed-in user asking about their own account gets the right answer (yes if they hold the role, no if not).
- A signed-in user asking about someone else's account always gets "no", even when that person is an editor or the owner.
- The owner asking about any account gets the true answer.
- A visitor who isn't signed in can't run the check at all.
- The same four checks for "is this person an editor".

## How they run
- The tests run inside one database transaction that creates three made-up test accounts (owner, editor, ordinary user), acts as each one in turn, and then rolls everything back. No real accounts or roles are touched.
- One command runs them, kept beside the project's other tests.

## Technical details
- New file `supabase/tests/role_checks.sql`: `begin;` → insert three uuids into auth.users-free `user_roles` via a temporary disabled FK (`set session_replication_role = replica`) → for each case `set local role authenticated; set local request.jwt.claims = '{"sub":"<uuid>"}'` and `select has_role(...)` / `is_editor(...)` with `raise exception` on mismatch → `set local role anon` and expect a permission error → `rollback;`.
- New vitest `src/lib/roleChecks.test.ts` that runs the SQL file through `psql` when database access is available (skips with a clear message otherwise) and fails on any raised exception.
- Expected values come from your rule: own account only; owner sees all; visitors are refused.
