# Finish the open requests from the past hour

The history-question work and the testicular fix are done. Three requests from the past hour are still open:

## 1. Patient leaflets fit for every country
- Remove the whole "Where to get more help" block, including the Australian phone lines and every website address or source link.
- Retitle the emergency box with international wording: "call your local emergency number (000, 999, 911 or 112)" or go to the nearest emergency department. For urgent problems, see your doctor, a local clinic or an urgent care centre.
- Replace Australian helpline numbers inside leaflet text (Lifeline, Quitline and others, 17 places) with general wording such as "your local crisis line" or "a quit-smoking service".
- Make the fix in the leaflet source list and rebuild the page so it holds.

## 2. The 201 one-line KFP cases (Batch 47)
- Expand each one-line case into a full 3–7 line case (45–130 words), keeping its questions, answers and ID.
- Do the same for the other 126 short originals (Batches 36, 37, 38 and 45, plus one more).
- The expanded cases replace the one-line versions in practice and mock papers. Your original wording stays saved for reference.
- The expanded cases are written during building with the usual quality checks. The app makes no AI calls while running.

## 3. Easy-first questions and front-page wording
- MCQ, AKT and other single-answer exam banks start with easier questions. Once the user gets enough right in a row, harder ones follow, then the hardest. A run of wrong answers steps back down. Progress is saved on the user's device.
- Front page career lines:
  - Australia: "Your helper from AMC 1 to Fellowship, and everyday practice"
  - UK: "From PLAB / UKMLA to Membership, and everyday practice"
  - Canada: "From MCCQE to CCFP, and everyday practice"
  - NZ: "From NZREX to Fellowship, and everyday practice"
  - USA: "From USMLE to Board Certification, and everyday practice"
  - MRCGP [INT]: "From family medicine training to MRCGP [INT], and everyday practice"

## Checks
- Open a leaflet and confirm there are no help section, phone lines or web addresses, and that the emergency box uses the new wording.
- Open KFP practice and confirm no one-line cases remain. Check that the total count has not changed.
- Answer a few MCQs and confirm the difficulty steps up, then back down. Read the front page.

## Technical details
- Leaflets: `public/tools/patient-info/leaflets.json`, rebuilt by `scripts/build-patient-leaflets.mjs`, with an update to `scripts/test_patient_leaflets.py`.
- KFP: add a short-stem expansion mode to `scripts/generate-exam-items.mjs` (openai/gpt-6.1-terra). Write `kfp-expand-*.json` keyed by item ID. The importer applies the expansions over the originals and `public/studio-original/kfp.json` stays byte-unchanged. The runtime loader overlays the expanded stem.
- Adaptive order: a pure `nextLevel()` helper in `src/lib/examPractice.ts` sorts by `level`/`hard`, with a test. Wire it into the MCQ list in `exam-studio.tsx` under a URL flag (`order=adaptive`, on by default).
- Front page: the subtitle field on the `hub_projects` cards, or the static text in `src/routes/index.tsx`.
