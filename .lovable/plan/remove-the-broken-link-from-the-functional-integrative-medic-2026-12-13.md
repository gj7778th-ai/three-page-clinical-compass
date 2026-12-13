# Remove the broken link from the Functional & Integrative Medicine card

## Change
1. Clear the card's link, which points to the private GitHub page. The card keeps showing "Coming soon" without a link, the same way the ECG Course card does now.
2. Check on the front page that the card no longer opens GitHub.
3. When you send the public .base44.app address, add it to the card.

## Technical details
- Data update only: set `hub_projects.url` to empty for the row titled "Functional & Integrative Medicine Course". No code change.
- Record in project memory that this card stays unlinked until the owner gives the public address.
