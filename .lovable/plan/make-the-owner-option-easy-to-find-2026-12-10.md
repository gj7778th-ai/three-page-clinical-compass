# Make the Owner option easy to find

## What is happening now
- The "Owner dashboard" button shows on the front page only after you are signed in as the owner; signed out, it reads "My account".
- The only other way in is the small "Owner & editor sign-in" link at the very bottom of the front page footer.
- Other pages (such as Subscribe, where you are now) have no owner link at all, and on a phone screen the footer link is easy to miss.

## Changes
1. Add an "Owner" link to the top bar on every page, visible on phones too. Signed out it opens Owner & editor sign-in; signed in as owner or editor it opens the Owner dashboard.
2. On the front page, show "Owner & editor sign-in" beside "My account" when signed out, so it is visible without scrolling.
3. Check on a phone-sized screen, signed out and signed in as the owner, that the link shows and opens the right page.

## Technical details
- Top bar lives in src/routes/__root.tsx; use the existing role hook (owner/editor) to pick the label and target (/owner).
- Front page button in src/routes/index.tsx line 33.
