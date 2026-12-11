# Remove RadStudy Buddy and Globo from the main page

## What changes
- Delete the two cards "RadStudy Buddy" and "Globo — World Summary Hub" from the Vita Clinical Education front page.
- All other cards (GP Atlas, ECG Primer, Cannabis Medicine Course, Cannabis Medicine Compendium, Teleconsultation, Functional & Integrative Medicine) stay unchanged.
- Save a memory note: do not add other apps to the front page unless the owner names them.

## Technical details
- Delete rows from `hub_projects` with ids e846e871-fd22-4ffe-b443-9538fb272d85 (RadStudy Buddy) and 5c3bdd67-cf46-4141-81b8-d3ed90ccc8ea (Globo).
- Verify `/` in the browser no longer shows either card.
