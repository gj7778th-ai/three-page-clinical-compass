# Front page: link the four courses to their own GitHub apps

## What the front page will show
GP Atlas, then four course cards, each opening its own app (not a page inside GP Atlas):

| Card | Links to |
| --- | --- |
| Cannabis Medicine Course (the Cannabis Compendium) | its published app, medcompend.com (falls back to cannabis-medicine-compendium.vercel.app) |
| Functional & Integrative Medicine Course | its GitHub app, github.com/gj7778th-ai/functional-and-integrative-medicine, until it has a live address |
| ECG Course (renamed from "ECG Primer Course") | its own GitHub app; address needed |
| Teleconsultation Skills Course | its own GitHub app; no longer the GP Atlas teleconsultation guide; address needed |

- No new cards are created, and the generic picture tiles made for these cards are removed. Each card keeps only its name, short description and link.
- The cards stay "Coming soon" as you asked earlier, but each "Coming soon" label links to its app so you can open it.

## What I need from you
Your GitHub currently shows only four public repositories (Islamic Deen Companion, Practical Procedure Atlas, Slotboard, Vidtrans). The ECG and Teleconsultation repositories are private or renamed, so I can't see them. Until you send their GitHub or live addresses, those two cards stay unlinked.

## Technical details
- Update the existing four rows in the front-page card list (no inserts or deletes): set title "ECG Course", the urls above, and clear the image field so no generated tiles show.
- src/routes/index.tsx: render the coming-soon card's link to its external url (opens in a new tab) when the url is set.
- Update the front-page-courses memory: the ECG card is called "ECG Course", Teleconsultation is a standalone app, and cards link to the owner's GitHub apps.
- Check the front page in the browser: there are five cards and each link opens the right address.
