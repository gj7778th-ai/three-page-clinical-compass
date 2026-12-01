# Owner-only lock on Part 4 Conditions (password version)

Recognising your Lovable account automatically isn't available in this project, so the lock uses a private owner password instead. You've already saved that password.

## What changes for people
- **You:** open the new "Owner unlock" page (link at the bottom of the Book), enter your password once, and Part 4 Conditions appears in the Book and every condition page opens. It stays unlocked on that browser for 7 days, with a "Lock" button to end it early. Works in preview and on the published site.
- **Everyone else** (preview-link visitors, published visitors, anyone typing a condition address): no Part 4 section, no condition search, condition pages say "Page not found". The condition files themselves are stored scrambled, so fetching them directly gives unreadable data.
- When Conditions is finished, one switch opens it to everyone.

## Technical details
- `src/lib/ownerGate.functions.ts`: `unlockOwner` (timing-safe compare against `OWNER_PASSWORD`), `lockOwner`, `getOwnerAccess` → `{ allowed }`, and `getConditionKey` (returns the decryption key only when the encrypted session cookie, signed with `SESSION_SECRET`, says unlocked). Cookie: httpOnly, secure, SameSite=None, 7 days.
- Encryption: the sheet-assets build plugin writes each `src/data/cond/N.json` to `public/data/cond/N.json` encrypted with AES-256-GCM (base64 of iv + ciphertext + tag). Key lives in a server-only file `src/lib/condKey.server.ts` (read by the plugin, never shipped to the browser). Authoring files in `src/data/cond` stay unchanged.
- `loadCondition`: get key via `getConditionKey`, fetch ciphertext, decrypt with Web Crypto; `/c/$num` loader throws notFound when no key.
- `/owner` route: unlock form + lock button. Book and home use `getOwnerAccess` (replacing the host check in `src/lib/devPreview.ts`); keep `CONDITIONS_PUBLIC` as the launch switch (when true, key is returned to everyone).
- Tests: unlocked-only key release; encrypt/decrypt round trip. Browser check: locked → Part 4 hidden and `/c/<n>` not found; raw file unreadable; unlock with password not testable by me (I don't know it) — I'll test with a temporary test password in a unit test instead.
- Update AGENTS.md rule; record owner memory note that the lock is password-based.
