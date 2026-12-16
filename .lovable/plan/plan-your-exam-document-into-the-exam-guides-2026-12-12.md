# Plan: your exam document into the exam guides

The document is copied word for word, with no AI rewriting.

## 1. Each exam's own section goes on its own page
- Sections for one exam (from both halves of the document) are added to that exam's guide page: AMC, PLAB 2/UKMLA, MCCQE and NAC, NZREX, MRCGP SCA, FRACGP, FACRRM, FRNZCGP, CCFP and MRCGP International (with MCPS/FCPS).
- New guide pages for the exams that have none yet: MCCQE, Malaysia (MAFP/icFRACGP), Singapore MMed, USMLE Step 2 CK/Step 3 and PESCI. They link from "Banks by exam".
- Existing text on each page stays. The new material comes after it under coloured headings, with tables kept as tables.

## 2. Sections 17 and 18 on every exam page
- "Master syllabus of undifferentiated presenting complaints" (17) and "Unusual conditions that should not be omitted" (18) are added near the end of every exam page as compact, small-print lists.

## 3. New article for sections 19 to 21, pinned at the top of Exam Studio
- "Examination difficulty, question-bank design and national references" holds section 19 (difficulty and case-writing rules), 20 (proposed international bank) and 21 (national references).
- It shows as the first card above "Banks by exam".

## 4. The rest of the document
- The shared parts (comparison of formats, other exams, unusual topics, how a topic differs between exams, the proposed bank, population coverage: sections 1, 11–14 and 16) go into the same new article under "Across all examinations", so nothing is lost.

## Technical details
- scripts/build-exam-guides.py reads the upload, copied to drafts/chapter-sources/exam-guides-source.txt, and splits it on the numbered headings. It maps each section to a bank id and appends a block to public/chat-guides/exam-guide-<id>.html (idempotent marker). It also writes exam-guide-overview.html and the new exam pages.
- Register the new guides in src/lib/chatGuides.ts (group "Exam Preparation"), add the pinned card in src/routes/exam-studio.tsx and the new banks' links in src/lib/examBanks.ts.
- Test: every source line appears in exactly the intended page(s), and 17/18 appear on all exam pages.
