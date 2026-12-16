# Tidy the app cards on the main page

## What changes
- Remove "RadStudy Buddy" and "Globo — World Summary Hub".
- Remove the duplicate "Cannabis Medicine Compendium" card; keep one "Cannabis Medicine Course" card, linked to the compendium app, marked "Coming soon" (not clickable yet).
- "Functional & Integrative Medicine Course": your GitHub has this app (functional-and-integrative-medicine) but no published web address was found. Link it to that app and keep it "Coming soon" (not clickable yet); swap in the live address once it is published.
- "ECG Primer": link it to the ECG chapters page (the 18 emergency and rhythm chapters) and make it open and clickable.
- GP Atlas and Teleconsultation stay unchanged.
- Save a memory note: front-page apps only as the owner names them; cannabis and integrative cards stay "Coming soon" until the owner opens them.

## Technical details
- `hub_projects`: delete ids e846e871… (RadStudy), 5c3bdd67… (Globo), e9f541d0… (Compendium).
- Update 7280edb4… (Cannabis Course): url https://cannabis-medicine-compendium.vercel.app, coming_soon true.
- Update e250b6d6… (Functional): url https://github.com/gj7778th-ai/functional-and-integrative-medicine, coming_soon true.
- Update 0516713a… (ECG Primer): url /ecg, coming_soon false.
- Confirm the hub renders coming_soon cards as non-clickable; verify `/` in the browser.
- Add these tasks to roadmap.md.
