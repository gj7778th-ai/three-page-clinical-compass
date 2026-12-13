# Link the Functional & Integrative Medicine course to its Base44 app

## Current state
- The Vita Clinical Education front page has a "Functional & Integrative Medicine Course" card.
- At the moment the card links to the GitHub repository (github.com/gj7778th-ai/functional-and-integrative-medicine). That repository is private and shows "not found" to visitors, so the card goes nowhere useful.

## Change
1. Change the card's link to the live Base44 app address (https://<name>.base44.app). You need to supply this address: open the app on Base44, press Publish/Share and copy the public link.
2. Keep the card's "coming soon" state as it is until you open the course.
3. Open the front page and check that the card goes to the Base44 app.

## Notes
- A GitHub repository holds the code, not the running website, so the card can't link there.
- You can also paste the address into the card yourself on the Owner dashboard.

## Technical details
- Update `hub_projects.url` for the row titled "Functional & Integrative Medicine Course". This is a data update, not a code change.
- Paying for the course in GP Atlas stays separate. The Base44 app checks subscriptions through /api/public/course-access.
