# Finish the outstanding work from the past three days

Worked in this order, each batch checked before the next starts. Nothing is published.

## 1. Emergencies: apply the agreed final list
- Keep the 24 medicine-related sheets (EMG-214–233, 238, 239, 247, 254) and move them under the existing headings: Toxicology & overdose, Diabetic & metabolic, Shock & bleeding, Stroke & neurological, Breathing difficulty, Chest pain & cardiac.
- Take the 18 hospital-only sheets (EMG-234–237, 240–246, 248–253, 255) out of the reader list. They are hidden, not destroyed, so numbers never change and you can bring any back.
- Where a new sheet repeats an older one (opioid overdose, adrenal crisis, SGLT2 ketoacidosis, sulfonylurea hypoglycaemia, anticoagulant bleeding), keep both and add a "See also" link between them; no text is merged or dropped.

## 2. Treatment text for every condition in the merged Step 11
- 26,215 of 47,814 condition names on 1,876 Part 1 sheets still have no treatment entry.
- First pass, no writing: match each gap to a treatment already written for the same condition elsewhere in the volume (synonym-aware, whole-name only), and copy it across with a record of where it came from.
- Second pass: write the remainder chapter by chapter, starting with not-to-be-missed conditions, then common, uncommon and rare. Each entry gives medicine (generic), adult dose, route, frequency, common and serious side effects, contraindications, non-drug measures and disposition, checked against Australian references; anything that cannot be confirmed is left marked for your review rather than guessed.
- Append-only: existing wording is never altered. Masquerade rows and Part 5 stay out, as you asked.
- Progress count reported after each chapter.

## 3. Medical Statistics main chapter
- Five older checks fail because the main chapter lost some of its original headings, sentences and charts in an earlier rewrite.
- Restore the missing original passages and charts from the saved source into the chapter, beside the four uploaded parts already added, until all eight checks pass.

## 4. Signs, pictures and uploaded documents
- Clinical Signs: locate the three named signs documents among your uploads, compare them sign by sign with the chapter, add anything missing, and caption the 78 uncaptioned grid pictures from their source position.
- Paediatric and Atlas signs still without a picture: attach a matching uploaded picture where one exists; list the rest for you.
- Blue-dot sign: make the close-up crop.
- Black rectangle and circle masks: confirm they are burned into the saved picture.
- Ergonomics article (35 pages, 42 pictures) and Death Certification document (16 pages, 6 pictures): add in full with their pictures to the matching chapters.
- Foetal monitoring, genetics, diet and the toxidrome uploads (antimuscarinic, cholinergic, sympathomimetic): compare each source against its page and restore anything missing.
- Foreword: confirm the full text and all eight examination bodies are on the front page.

## 5. Exam Studio checks
- Confirm the four-question SAMP layout and the CCE, OSCE, StAMPS and CBD arrangement in both practice and mock papers, before and after submitting, on an original and a newer station.
- Fill thin patient summaries where source material exists.

## 6. Final checks
- Desktop and phone, signed in as owner and signed out, on changed pages.
- Update the three-day record so every one of the 81 requests reads done, or names exactly what it still waits on.

## Technical details
- Emergencies: add a `withdrawn` flag and corrected `category` per entry in `public/emergency/index.json` through the generator's index writer; filter in `src/lib/emergencies.ts` and `src/routes/emergencies.tsx`; direct `/emergency/$id` for withdrawn IDs shows the owner-only view; update `src/test/emergencySearch.test.ts` counts. No JSON sheet files deleted.
- Management: extend `scripts/complete-management-from-source.ts` with a cross-sheet exact/synonym pass (`covers`), audit to `docs/audits/part1-management-*.json`; second pass via `scripts/generate-presentations.mjs`-style development-time writer into `conditionMgmt` with `managementSource`, gated by `checkSheet` and `masterRollout` byte preservation.
- EBM: fix inputs of `scripts/build-ebm-chapter.py` / `build-medical-statistics.py` so `scripts/test_medical_statistics.py` passes without removing upload parts.
- Uploads: `scripts/build-educational-supplements.py`, `build-signs-pictures.py`, new deterministic builders for the ergonomic and death-certification PDFs; pictures as CDN pointers.
- Small fix folded in: one shared nonempty-history check in `scripts/template-rewrite.mjs`.
