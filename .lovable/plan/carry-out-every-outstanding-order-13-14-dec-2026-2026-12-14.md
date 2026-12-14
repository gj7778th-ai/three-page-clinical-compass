# Carry out every outstanding order (13–14 Dec 2026)

Most of yesterday's (13 Dec) orders are already built and saved: adaptive history openings and detailed history questions, consultation templates A/B/C, KFP cases merged and lengthened, repeated CCE/OSCE tasks fixed, dictate button and materials tab fixed, autosave, page-1-only banner, smaller font, country info moved to the GP Atlas front page. Every order from today (14 Dec) is still waiting. This plan does them in this order.

## 1. Station answers
- Add a "Clear answers" button next to "Saved on this device" in CCE, OSCE, StAMPS, CBD and PESCI, with a confirmation step, so a candidate can try the station again.
- Show examiner and candidate notes, checklists and red-cross items as bullet points, not run-on lines.
- Give CCE, StAMPS, CBD and PESCI the same Candidate and Examiner views as OSCE. The marking guide stays hidden in Candidate view until the answer is submitted.

## 2. Look of the sheets
- Make step bands slightly taller, with bold white text and a different colour for each step (never yellow; red only for danger).
- Colour all headings, condition names, tests and medicines across sheets, condition pages, exam pages and Exam Studio.

## 3. Picture spaces
- One hidden multi-photo plate per sheet, seen only by the owner and editors.
- One multi-photo space in Physical Examination and one in Investigations. Remove all other picture spaces from sheets. Empty spaces stay hidden from the public.
- Picture spaces in MCQs, KFPs, CCE/OSCE materials, StAMPS, CBD and PESCI findings, wherever a picture or exam material belongs.

## 4. Bulk picture uploader with dark-green banner
- A drag-and-drop uploader on the Owner dashboard: 50–100 pictures at once, matched to sheets and stations by filename or a chosen destination, with progress and retry.
- Every picture gets the dark-green "GP ATLAS" banner with its own title, stamped into the file and repeated as a header above it in the app.
- Place every picture you have uploaded (earlier archives included) where it belongs, mainly: physical examination sheets and exam modules, the main Atlas page (visual signs, dermatology, genetics), the Radiology Album (X-rays, CT, MRI, ultrasound, ECG) and the pathology atlas on the main Atlas page (pathology pictures stay out of the pathology guides). Duplicates are skipped; procedure diagrams go to procedures only.
- Stamp and place the pictures you have already sent: the 9 unique posters, the 37 pictures in medical_images_01–10, the gut–brain picture, and add eye signs 045–049 (ptosis, ectropion, entropion, hordeolum, chalazion) to Signs.

## 5. Open-licence pictures for questions and stations
- Pull public-domain and CC-BY pictures (Wikimedia Commons, CDC image library, open-access journals) for the most common ECG, chest X-ray, abdominal X-ray, fracture and skin-sign questions. Each gets the banner and its licence and source noted on the examiner side.

## 6. New exam content
- A CST OSCE: HPV 16/18 with LSIL or worse, and non-16/18 HPV with intermediate results, following the National Cervical Screening Program. Also 4–6 MCQs and one KFP on next steps after a positive CST.
- Compare the AMC 143-case list, RNZCGP core topics and other college topic lists against the current banks, then add scenarios and questions for the topics that are missing.
- A "Common exam topics" panel for each licensing, membership and fellowship exam.

## 7. Front page (Vita Clinical Education)
- Three plates: (1) GP / Family Medicine trainees, practising GPs and trainee doctors; (2) Licensing, Membership, Fellowship and Certification exams (AMC, GMC/PLAB, RACGP, ACRRM, RCGP, RNZCGP, HKCGP and others); (3) Courses for upskilling. Every course sits under the Courses tab. Existing course links stay unchanged.

## 8. Diagnostic Imaging Pathways
- A new guide on choosing the right imaging test (first-choice test, when not to scan), written in our own words with references.

## 9. Writing that needs AI credit (runs only while credit lasts)
- Step 11 Clinical Decision Matrix on every clinical sheet: five coloured groups, five columns with real features, expected test results, doses and next steps. Not on administrative sheets.
- Continue the full-text run across the remaining ~2,300 sheets in batches that resume where they stopped.
- Finish the written explanations for exam answers.
- If credit runs out, the run stops safely and resumes later. Everything else in this plan uses no credit.

## Technical details
- Clear answers: reuse `clearSaved` in `src/lib/answerAutosave.ts` and the existing reset in `StationPlayer.tsx`.
- Bullet points: a `toPoints()` helper in `src/lib/stationPoints.ts` and a `<Points>` component.
- Banner: a Pillow script in `scripts/stamp-banner.py` (`#064e3b`) uploads with `lovable-assets` and mounts pictures through `presentationPictures.ts`, `posters/extra.ts` and `signs`. A `ClinicalImageCard` component shows the web header.
- Bulk uploader: `guide-pictures` storage, plus `picture_overrides` rows, owner/editor only.
- Exam items: added through the existing importers with whole-batch validation. Existing IDs and numbers never change.
- Step 11 and the full-text run: development-only scripts (`template-rewrite.mjs`). The published app makes no AI calls.
