# Continue building: remaining items from 13–14 Dec

## 1. Open-licence pictures
- Pull public-domain / CC-BY pictures (Wikimedia Commons, CDC PHIL, PMC CC-BY) for ECG, chest X-ray, abdominal X-ray, skin signs and examination findings.
- Stamp each with the dark-green GP ATLAS banner and its title; record source and licence.
- Attach to: exam material tabs (CCE, OSCE, StAMPS), CBD/PESCI findings, MCQ/KFP scenario slot, and matching sheets and guides.
- First wave: about 50 pictures for the commonest ECG and imaging questions.
- Dislocation set for exams: open-licence X-rays and clinical photos of shoulder (anterior, posterior), knee/patella, hip (posterior, prosthetic) and ankle fracture-dislocation, plus look-alikes (AC joint injury, clavicle and proximal humerus fractures, patellar tendon rupture, neck of femur fracture, ankle fracture without dislocation). Used in MCQ, KFP, OSCE and StAMPS items and the Radiology Album.

## 2. Station marking views
- Examiner notes, candidate instructions and checklists shown as bullet points (split run-on text), crosses and ticks one per line.
- Same Candidate / Examiner switch as OSCE in CCE, StAMPS, CBD and PESCI; examiner material hidden until submit.

## 3. Sheet look
- Step bands slightly taller, bold white text, a distinct colour per step (no yellow; red only for danger).
- Headings and condition names coloured across sheets, conditions, exam modules and stations.

## 4. Picture spaces
- One hidden owner/editor plate per sheet (multi-photo), one multi-photo space in Physical Examination and one in Investigations; remove the other spaces; empty spaces never shown to the public.
- Bulk uploader on the Owner dashboard: drag many pictures, pick destination, banner stamped automatically.

## 5. Exam content
- Add scenarios and questions for college and licensing topics not yet covered (AMC, RACGP, ACRRM, RNZCGP, RCGP, HKCGP), written by me and checked against guidelines.
- Common exam topics list per exam on the Exam Studio page.
- Diagnostic Imaging Pathways style guide (own words, cited).

## 6. Needs AI writing credit (only if credit available)
- Step 11 decision matrix, full-text sheet run, exam answer explanations.

## Technical details
- Banner: reuse /tmp stamping script as scripts/stamp-banner.py; uploads via lovable-assets batch pointers.
- Points: src/lib/stationPoints.ts toPoints() + <Points> component used in StationPlayer, CbdPlayer, StationWorkstation.
- Styles in src/styles.css (.sec-h); picture spaces in PictureSpaces.tsx / HeadingPictureSpaces.
- Order of work: 2 → 3 → 4 → 1 → 5 → 6.
