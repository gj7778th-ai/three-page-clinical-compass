# Owner-only lock on Part 4 Conditions

## What changes for people
- **You (signed in to Lovable as docpkgj777@gmail.com):** Part 4 Conditions shows in the Book and every condition page opens, in preview and on the published site.
- **Everyone else** (preview-link visitors, published-site visitors, anyone typing a condition address): no Part 4 section, no condition search, and condition pages say "Page not found". The condition sheet files themselves are refused too, so they can't be fetched directly.
- No sign-in button is needed: the app recognises your Lovable account automatically.
- When Conditions is finished, one switch opens it to everyone.

## Technical details
- Run `sso--setup_sso_identity` (Lovable workspace identity; no Cloud needed).
- Owner check in a server-only helper `src/lib/owner.server.ts`: `getSessionUser()` email equals `docpkgj777@gmail.com` (compared lowercased); exposed to pages through a server function `getConditionsAccess` returning `{ allowed }`.
- Move condition sheets out of the public folder: the sheet-assets plugin stops copying `src/data/cond` to `public/data/cond`; a new server route `src/routes/api/cond.$num.ts` reads the bundled sheet only when the owner check passes (403 otherwise). Check server-runtime-limits for file size/bundle approach (likely read from built server assets rather than importing all 474 files).
- `loadCondition` fetches from the new route; `/c/$num` loader calls `getConditionsAccess` and throws notFound when not allowed.
- `book.tsx`: replace `useShowConditions` (host check) with the owner access result from the loader; keep `CONDITIONS_PUBLIC` flag as the launch switch. Remove the host-based `isDevPreviewHost` gate and its test, replace with a test that only the owner email is allowed.
- Update AGENTS.md rule; verify: signed-out request to the condition API returns 403, `/c/1` shows not found without identity, Book hides Part 4.
