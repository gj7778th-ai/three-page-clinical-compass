# Today's orders: exam pictures, ECG rules and drawings, then the rest of today's list

## What I checked first

- The pictures pushed for Exam Studio: 200 picture-based questions were pushed, but the push itself says "images not verified". Only 22 pictures are real, checked files already attached (wrist fracture, nerve and hand diagrams, rashes and similar). 4 are held back because the picture was not checked against the diagnosis (3 of them ECGs). For the other 170 or so questions only a web link to a picture was pushed, not the picture.
- ECG on presentation sheets: 1,154 of 2,377 sheets currently show the ECG block, because any sheet that mentions an ECG test gets it.
- ECG drawings: there are 19 station ECG strips and 35 ECG patterns drawn on sheets. I have not yet looked at each drawing, so finding the faulty ones is the first step of that job.

## Order of work

### 1. Link the pushed exam pictures to the correct questions
- Match each pushed picture to its own question by the picture number already stored with the question, never by title guessing.
- Attach the 22 checked pictures (if any are not yet showing) and show them the way the exam needs: in the question where the candidate must read the picture, after the answer where the picture would give the diagnosis away.
- For the linked-only pictures: fetch each one, look at it, and attach it only when it truly shows the finding in the question and its licence allows reuse. Faces get an eye bar. Anything that fails goes on a held list with the reason.
- Give you an exact count: attached, held, and still missing a picture. Questions without a picture stay usable as text questions.

### 2. ECG only where it belongs
- Show the ECG block on presentation sheets only for: very unwell patients, chest pain, palpitations, fainting and collapse, poisoning, drug overdose or toxicity, drowning, hypothermia and hyperthermia, and electrolyte imbalance.
- On every other sheet the ECG block and ECG pictures are hidden. The sheet's own text is not deleted, and an ECG listed as a test stays in the test table as one line.
- Same rule for exam stations: an ECG exhibit only on stations of those kinds.
- A test proves the list: named sheets that must show an ECG and named sheets that must not.

### 3. Fix the ECG drawings
- Draw all 54 ECG pictures to image files and look at each one for: labels written over the trace or over each other, text running off the edge, wrong rhythm for the named condition, wrong rate, missing or wrong labels.
- Fix each fault in the one place the drawings are made, so every page using it is corrected. Each strip keeps a clear label and the "simulated strip" caption.
- Check each rhythm against a standard ECG reference before and after; list any I could not confirm.

### 4. The rest of today's orders, in this order
1. Station answers: every attempt starts with empty boxes; old typed answers are cleared; only scores are kept.
2. Station prompts: no Prompt tab; a prompt appears as a bubble only when a saved answer missed a checklist item, up to three per task, one at a time.
3. Station tasks: open questions with no diagnosis given away; crowded tasks split; "ISCE" wording changed to OSCE.
4. Assessment layout for visits done by interview and questionnaires or GP aid tools: no physical examination, no differentials, built from the available information and interview answers. Travel, fitness, pre-employment and similar visits get the assessment layout with examination only where the sheet has it.
5. History opening: "What brings you in today?", then "Tell me more about it.", then the timing question.
6. Pictures: open sharp, small ones enlarged about two times, large ones reduced to 40–50%; diet and exercise chapter pictures set to medium size.
7. Misplaced pictures moved: clinical signs to Physical Examination or the Atlas, scans to Radiology; wrong pictures taken off presentations.
8. Each article in one chapter only; one History Taking chapter and one Physical Examination chapter; chapters 54 and 55 merged into the main Pathology and Imaging chapter; chapters that show "page not found" hidden.
9. Mnemonics and frameworks: letter and meaning on one line.
10. Emergencies chapter: Australian resuscitation (CPR) guidelines, anaphylaxis action plan and asthma action plans added from the official Australian sources, cited.
11. Blank picture boxes hidden from readers; an add-picture space with caption at the end of each section and chapter; eye bars on uncovered face photos.
12. Step 2B layout tidied; stray "20." removed from the GP domains heading.
13. Genetics chapter: gaps filled, pedigree diagrams and algorithms where needed. EBM chapter: terms and calculations defined with worked examples.
14. New logo in the top-left corner of every page at 7 mm, and as the browser tab icon.
15. Longer MCQ stories (three lines minimum), in batches.

## What stays the same
- Sheet, question and station numbers; all existing content; owner tools and access rules.
- No AI use in the running app. Nothing is published until you say so.

## Checks before I report
- Tests for the ECG rule, picture matching and station changes; build check; screen checks at desktop and phone size.
- A plain report with exact counts of what was done, what is held and why.

## Technical details
- Pictures: register in drafts/exam-bank-pictures/register.json, applied by scripts/import-staged-exam-banks.py; candidates in exam-bank-staging/visual; files uploaded as CDN assets.
- ECG rule: tighten ecgIndicated in src/lib/investigationSplit.ts to a title and content whitelist; station exhibits filtered in scripts/build-station-exhibits.py.
- ECG drawings: src/components/Ecg.tsx (35 patterns) and scripts/build-station-exhibits.py (19 SVG strips); rendered to PNG for inspection.
- Sheet JSON under src/data stays byte-identical; changes are at display time.

## Size
This is a large list. Items 1–3 come first and are saved before the rest starts, so they are safe if credits run short.
