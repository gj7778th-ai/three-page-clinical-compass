# Exam parts highlighted per exam, with an exam picker in each part

## What you will see
1. **Banks by exam shows each exam's parts as coloured chips**
   - AMC: MCQ · OSCE (clinical)
   - FRACGP: MCQ · EMQ · KFP · CCE
   - FACRRM: MCQ · StAMPS · CBD
   - PLAB: PLAB 1 (MCQ) · PLAB 2 (OSCE, clinical)
   - MCCQE: MCCQE (MCQ only, name changed from "MCCQE Part I + NAC")
   - NAC: OSCE (clinical), kept as its own exam
   - MRCGP: AKT (MCQ) · SCA (CCE)
   - MRCGP International, NZREX, FRNZCGP, CCFP: their own parts
   Clicking a chip opens that part with that exam already chosen.
2. **MCQ and EMQ tabs get an "Exam" drop-down** (All exams, AMC, PLAB 1, MCCQE, FRACGP, FACRRM, MRCGP, MRCGP International, FRNZCGP, CCFP). Choosing one shows only the questions for that exam.
3. **The OSCE tab is renamed "OSCE (clinical)"** and gets the same kind of drop-down, listing only the exams that have an OSCE: AMC, PLAB 2, NZREX, NAC, MRCGP International. Choosing one shows that exam's stations.
4. **Level note in the drop-down:** AMC, PLAB and NZREX are marked "entry level". FRACGP, FACRRM, MRCGP, CCFP and FRNZCGP are marked "postgraduate – harder".

## Technical details
- examBanks.ts: add `parts: {label, format, clinical?}[]` and `level: "entry"|"postgraduate"` to each bank. Split PLAB into PLAB 1 (mcq) and PLAB 2 (osce). Rename the Canadian bank to MCCQE (mcq). Keep NAC as an OSCE bank. Bank IDs that are already used in question tags stay the same.
- exam-studio.tsx: render the part chips, plus a per-format exam `<select>` that lists the banks whose `parts` include the current format. Filter the questions with the existing inBank(). Store the choice in the URL search (`exam`). Change the OSCE tab label to "OSCE (clinical)".
- Questions that are tagged for an exam come first. Other matching questions in the shared pool follow (existing rule). An exam with no fitting questions shows "No questions for this exam yet".
- Update examBanks.test.ts: each bank's parts, PLAB 1/PLAB 2 split, MCCQE is MCQ only.
- No AI writing, no question or ID changes.

---

# Part B: How-to steps for special tests, plus a closing courtesy line

## What you will see
1. **Every special test in the newly added examination sheets explains how to do it.** This covers the 22 focused examination sheets (vertigo and nystagmus, hand and wrist, elbow, cerebellar, nerve palsies, TMJ and the rest) and the 12 surgical sheets. Each test that is only named, or only has its result, gets a short "How to do it" line:
   - patient position
   - what the examiner does, step by step
   - what a positive result looks like and what it means
   For example: Dix–Hallpike, head impulse, Phalen, Tinel, Froment, Finkelstein, Cozen, Trendelenburg, Murphy, cough impulse.
2. **The "Before and after every examination" note on every sheet gets one more line:** "Thank the patient, and help them dress and get comfortable if appropriate."

## Technical details
- Audit first: a read-only script lists every special test in those sheets that has no technique wording, so the gaps are known before anything is written.
- Steps are written in own words at development time, once, and added to the sheet sources (append-only, existing wording kept). The sheets are then rebuilt with scripts/build-exam-modules.py. There is no AI in the app.
- Add one line to NOTE in scripts/build-exam-modules.py, rebuild, and extend scripts/test_surgical_exam_modules.py to check the new line and that each listed test has its steps.
