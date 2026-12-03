# Parts 4 and 5 "Coming soon" for the public

Visitors on the published site see Part 4 (Procedures) and Part 5 (Conditions by Specialty) as greyed-out, unclickable entries marked "Coming soon". The owner and editors, and the preview, keep full access so work can continue.

## What visitors will see
- Book contents: Parts 4 and 5 still listed, but dimmed with a "Coming soon" badge; no chapter lists open.
- Homepage entries for Parts 4 and 5: same disabled look and badge.
- Opening a procedure or condition link directly: a short "Coming soon — this part is still being prepared" notice with a link back to the Book, instead of the sheet.
- Search results for procedures and conditions hidden from visitors.

## Who still sees everything
- Owner and editor accounts when signed in.
- The preview while building.

## Technical details
- `src/lib/devPreview.ts`: set `CONDITIONS_PUBLIC` and `PROCEDURES_PUBLIC` to false; extend `useShowConditions` / `useShowProcedures` to also return true for signed-in owner/editor (existing role check).
- `src/routes/book.tsx` and homepage: render disabled Part 4/5 cards with a "Coming soon" badge when the hook returns false (instead of hiding them).
- `src/routes/c.$num.tsx`, `src/routes/procedure.$slug.tsx`, `src/routes/t.$id.tsx`: show a shared ComingSoon notice when hidden.
- Update `src/lib/devPreview.test.ts` to expect false; update the AGENTS.md rule (owner 3 Dec 2026: Parts 4–5 coming soon for public).
- Browser-check as a visitor and as preview.
