# GP Atlas title page

## What you will see
A new title page that opens first:

- **Heading:** GP Atlas
- **Subheading:** A reference resource for general practitioners, family physicians and other medical and nursing professionals.
- **Two large tabs:**
  - **Patient Presentations** → opens the current numbered presentations list.
  - **Specialities & Conditions** → opens the conditions by speciality/system list.
- **Top-right buttons:** **Preview** (look inside a few sample sheets) and **Subscribe**.
- **Footer:** "A service by Vita Clinical Education. All rights reserved. © 2026"

The current front page (all parts, chapters and guides) moves behind these tabs and keeps working as now; every sheet keeps its address.

## Preview and Subscribe
- **Preview:** a page showing 3–4 sample sheets (e.g. chest pain, blurred vision, a condition) with an "Open" button for each.
- **Subscribe:** a page with plan details and a "Subscribe" button. For now it shows a "Coming soon – leave your email" message; no payments or logins are added yet. Real payments and member logins can be added later if you want them.

## Look
Deep navy and clinical red banner style matching the existing sheets, large clean typography, no stock photos.

## Technical details
- New `/` title route; existing front page moves to `/library`-style routes: `/presentations` (Part 1 + Parts 3–4 links) and `/conditions` (Part 2). Old index content split between them.
- New `/preview` and `/subscribe` routes, each with own head() metadata.
- Background presentation writing continues unaffected.
