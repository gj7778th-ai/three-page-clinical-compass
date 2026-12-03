# CBD cases in Exam Studio

Bring the 170 ACRRM-style case-based discussions from our chat into Exam Studio as playable 30-minute cases.

## Steps
1. Recover every CBD case (001–170) from the chat history into the drafts folder, one file per case. Cases with overlapping topics are merged so none repeat.
2. Convert each case to the standard station layout: brief scenario, patient details, presenting complaint, task list, Proceed, then 3–4 tasks. Each task gets an answer box, a Prompts tab and an Exam material tab, with "No exam materials for this task" where a task has none.
3. Add a CBD tab in Exam Studio with a 30-minute timer, filters for the 17 curriculum areas, and search.
4. After Submit, show the marking checklist (tick what you covered), a score across the five ACRRM categories, a performance review and a case summary.
5. Add the agreed notice on the Exam Studio page (AMC, GMC, RACGP, ACRRM, etc.).
6. Label every case "AI-drafted, unreviewed". Hide question sources and change names, ages and numbers.
7. Check in the browser: open a case, answer, submit and see the marking, on desktop and mobile.

## Technical details
- Files: drafts/chat-extracts/cbd/*.md are converted to public/exam-studio/cbd-*.json chunks by a deterministic script (scripts/import-cbd.mjs) that checks the whole batch and creates files only when they don't exist yet. It also adds a cbd count to index.json.
- Player: reuse StationPlayer with a new "cbd" kind (30 min, 3–4 tasks). Progress is stored in the existing progress record. No AI runs while the app is in use.
- Cases the chat never fully wrote are listed as missing and are not invented.

# One-page summary redesign

Make every one-page summary look polished and easy to scan.

## Steps
1. Set the whole summary in Calibri, falling back to Carlito and Arial when Calibri isn't available.
2. Give each section a coloured header: questions, causes, examination, investigations, red flags and management.
3. Show the patient's opening words in purple. Show key words, test names, management options (physio, paracetamol, surgery, refer) and medicines in green. Show topic headings in their section colour.
4. Use clean cards with soft borders, tight spacing and no empty gaps. Lay it out in two columns on desktop and one column on mobile.
5. Check it in the browser on P241 (rash) and P271 (earache), on desktop and mobile.

## Technical details
- Keep the styling in the shared Quick Look renderer and src/styles.css tokens. The content logic doesn't change.
