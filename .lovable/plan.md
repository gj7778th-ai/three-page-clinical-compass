# Freebies tab

Add a "Freebies" tab listing free supplementary apps and tools useful alongside GP Atlas.

## What the user sees
- A "Freebies" link in the main menu and on the Book contents page.
- A Freebies page with cards grouped by use: Calculators and risk tools, Prescribing and medicines safety, Immunisation, Patient education, Mental health, Exam study.
- Each card: app name, what it does, who it is free for, platform (web, iPhone, Android), and an "Open" link that opens the official site in a new tab.
- A short note that these are independent, free resources not owned by GP Atlas.
- Same colour scheme and Back/Book navigation as other sheets.

## Starting list (free, credible, mostly Australian)
- Calculators: Australian CVD Risk Calculator (Heart Foundation), AUSDRISK, MDCalc, QxMD Calculate
- Medicines: TGA Product Information search, NPS MedicineWise resources, PBS search
- Immunisation: Australian Immunisation Handbook (online), Healthdirect
- Patient education: Healthdirect app, RCH Kids Health Info fact sheets
- Mental health: Head to Health, Beyond Blue, Lifeline, MindSpot
- Exam study: RACGP gplearning free modules, AMBOSS free articles, Geeky Medics free OSCE guides
- Others: FPnotebook, CDC/WHO travel health, Lifelines (rural/remote emergencies)

Owner can swap any item later.

## Technical details
- List in a static file `src/lib/freebies.ts` (name, url, category, description, platforms); no database, no AI.
- New route `src/routes/freebies.tsx` with SheetNav; link added in header nav and `/book`.
- Record in AGENTS.md: supplementary apps list lives in src/lib/freebies.ts.

# Remove "Teaching draft, unreviewed" from Chapter 58 pages
- Hide the red review line on the remaining sheet pages that still show it (ECG, emergency, condition and illustrated procedure sheets, and the CBD case header), matching the earlier removal on presentations and guides.
- Review flags stay in the underlying records so the owner can still track what is reviewed.
- Check one Chapter 58 page in the browser to confirm the notice is gone.
