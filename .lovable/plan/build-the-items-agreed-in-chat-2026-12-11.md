# Build the items agreed in chat

## 1. Front page course cards
Add four cards to the Vita Clinical Education front page, all marked "Coming soon": Cannabis Medicine Course, Functional & Integrative Medicine Course, ECG Primer, Teleconsultation Skills Course. Each gets its own colour accent. The GP Atlas logo goes on the front page in colour. All cards stay editable under Front page projects on the Owner dashboard.

## 2. Hide the Owner sign-in from visitors
The Owner link shows only to someone already signed in as owner or editor. Visitors don't see it. The owner opens /owner directly to sign in.

## 3. Pathway arrows and ECGs
- Make the arrows between pathway steps (Step 1 → Step 2 → …) long and bold, in the pathway's colour.
- Put the matching ECG strips into the cardiology pathways and emergencies: AF, STEMI and ST depression, SVT, bradycardia and heart blocks, Brugada, long QT, WPW, PE, VF, VT, asystole and hyperkalaemia.

## 4. Admin, statistics and AKT questions in Exam Studio
Load the questions taken from "The Other Twenty Percent" and the MRCGP AKT guide into Exam Studio as their own set. They'll be reworded in our own words, with no sources shown, five options each and named patients. They are tagged MRCGP AKT and FRACGP AKT and marked "AI-drafted, unreviewed".

## 5. Uploaded images
Upload the uploaded clinical images (about 526 unique ones) to the image store, sorted into their 13 groups. Then link them to the chapters they belong to: Radiology album, Cannabis Medicine, ECG Primer, Signs atlas, Examination sheets, Genetics, Pathology and Procedures. Real face photos get eye boxes before upload.

## Technical details
- Cards: insert rows into hub_projects. Logo: src/routes/index.tsx.
- OwnerLink in __root.tsx renders only when useStaff() is true.
- Connector component in src/routes/pathways.$slug.tsx. Ecg strip ids are mapped per step in src/lib/pathways.ts and src/lib/emergencies.ts.
- Questions go into drafts/ai-generated/exam/mcq-admin-akt.json → import-exam-studio.py /tmp/pool, then test_exam_rules.py.
- Images: lovable-assets create --batch from /tmp staging, with pointers under src/assets/clinical/<group>/. Faces go through scripts/add-eye-boxes.py first.
- Order: 1, 2, 3, 4, 5. Step 5 runs in background batches.
