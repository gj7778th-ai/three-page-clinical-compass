# Exam Studio: Candidate and Examiner arrangements, Case Materials, Patient Summary, four-question SAMP

Everything else is set aside. This plan covers only what was agreed on 25–26 December for Exam Studio.

## What I found today

- CCE, OSCE, StAMPS, CBD, PESCI and SOO each have one small "Examiner" switch. There is no choice at the start between practising alone and a two-person exam, and nothing changes colour.
- The case panel shows five tabs in one row: Candidate Instructions, Materials, Examiner Instructions, Patient Health Summary, Patient / Role-player Scenario. "Examiner Instructions" is visible to the candidate as a locked tab.
- The Patient Health Summary is plain text taken from the scenario, not a table.
- Materials are bullet lists under headings, not a table. The wording "Exam material" appears in the station, CBD, PESCI and mock exam screens.
- SAMP has 250 cases, and every one has a single question with 6–16 choices. None has four questions, and there is no written-answer version.
- StAMPS has its 3-question rural GP viva and KFP has its own screen; both stay as they are in content.

## What will change

### 1. Start choice on every station (CCE, OSCE, StAMPS, SOO, CBD, PESCI, SAMP)

The timing card that opens each station gets two large buttons:

- Candidate only – Self-practice
- Candidate + Examiner – Two-person examination

```text
Candidate only            Candidate + Examiner
+-----------+             +-----------+-----------+
| Candidate |             | Candidate | Examiner  |
|  (blue)   |             |  (blue)   | (purple)  |
+-----------+             +-----------+-----------+
```

- Candidate only: no Examiner tab at all. A help prompt appears as a bubble only after a saved answer misses a step (up to 3, indirect, never the answer) – the behaviour already agreed.
- Candidate + Examiner: two tabs. The Candidate tab shows no prompts, marking or model answers. The Examiner tab holds them, and the examiner's ticks are the mark.
- The old small Examiner switch is removed.

### 2. Colours

Candidate tab, its headings and step markers blue; Examiner tab, its headings and step markers purple; the same on all seven formats. No yellow.

### 3. Subtabs

Candidate: Station Overview · Patient Summary · Case Materials · Station Tasks

Examiner: Station Overview · Patient Summary · Case Materials · Examiner Instructions · Examiner Prompts (expandable) · Marking & Assessment · Expected Responses

- Station Overview: station number, exam type, time allowed, candidate instructions, task list (examiner side adds format and assessment domains).
- Examiner Prompts: each prompt listed with the marking point it tests, shown only to the examiner.
- PESCI keeps its own rating categories and CBD its own; neither is copied from CCE.

### 4. Patient Summary as a table

One standard table for every station: Patient, Setting, Presenting complaint, Relevant history, Medicines, Allergies, Examination findings, Investigation results, Other.

- Each row is filled only from that station's own sentences. A row with nothing in the case reads "Not stated in this case" – nothing is invented, and nothing that names the diagnosis is shown to the candidate before submission.
- An audit lists, per format, how many stations have each row filled and which stations have an almost empty summary. You get that list; writing missing summaries by hand is a separate step for you to approve, since it adds new clinical wording.

### 5. Case Materials as a table

- "Exam Materials" / "Exam material" / "Materials" becomes **Case Materials** everywhere, including mock exams.
- Shown as a table: Type (results, medicines, imaging, ECG, chart, document) · Item · Detail. Per-task release buttons stay as they are.

### 6. SAMP: one scenario, four questions, two formats

- Each SAMP case gets tabs: Station Overview · Clinical Scenario · Question 1 · Question 2 · Question 3 · Question 4 · Patient Summary · Case Materials.
- A switch at the top chooses the format for the same scenario:
  - Selectable answers: 1–5 choices to pick per question, with "Select N" stated.
  - Written / listed answers: up to five numbered lines per question, with a longer box when needed; marked on whether the clinical point is covered, not on identical wording.
- Examiner side per question: expected answers, acceptable alternatives, critical omissions, reasoning, marking points, plus an overall scenario mark.
- Where the questions come from: first, the original key-feature case behind each SAMP is checked – where it already holds four or more questions, they are used unchanged. Cases with fewer than four are completed by the development-time writer (same quality checks as other exam items, zero AI in the published app) and recorded as newly written for your review.
- Existing SAMP case numbers, the present single question (it becomes Question 1) and saved progress are kept.
- The CFPC Sample SAMPs PDF is used as a style guide only; none of its cases are copied.

### 7. Small fixes in the same pass

- "ISCE" does not appear on any Exam Studio screen today; the one remaining "AMC OSCE" label in a mock case becomes "AMC Clinical", as you asked on 15 December.
- StAMPS and KFP questions are not rewritten.

## Order of work

1. Start choice, blue/purple tabs and subtabs in the shared station screen (CCE, OSCE, StAMPS).
2. Same in CBD, PESCI and SOO.
3. Patient Summary table and Case Materials table, rename, audit list.
4. Mock exams: same names and tables, candidate view only until Submit paper.
5. SAMP four-question screen with both formats, using existing questions.
6. Complete SAMP cases that have fewer than four questions, in batches of 50, with a count after each batch.
7. Checks, then a report of exact counts. Nothing is published without your word.

## Checks before I report it finished

- On screen, desktop and phone, one original and one generated station in each of the seven formats: Candidate only shows no Examiner tab; Candidate tab in two-person mode shows no prompt, marking point or model answer before Submit; Examiner tab shows all of them.
- A scan of every station confirming no title condition word appears in the candidate's Patient Summary or Case Materials.
- Every SAMP case has exactly four questions in both formats; each selectable question has 1–5 keyed answers.
- Existing scoring tests still pass; new tests for the mode visibility rule, summary rows and SAMP marking.
- Saved progress and mock history open as before.

## Technical details

- New `src/lib/examArrangement.ts`: arrangement (`solo` | `paired`), active side, and one visibility table (tested) used by StationPlayer, StampsPlayer, CbdPlayer, CcfpPractice and the mock route; `stationMode.ts` scoring unchanged.
- `StationCaseTabs.tsx` rewritten to take `side` and render the subtab sets; blue/purple via two semantic tokens in `src/styles.css`.
- `src/lib/patientSummary.ts`: deterministic row extractor over station fields, passing through `concealDiagnosis` before submit; `scripts/audit-patient-summaries.ts` writes the audit.
- `caseMaterials.ts` / `stationMaterial.ts` return typed rows for the table; bank files stay byte-identical.
- SAMP: `scripts/build-ccfp-samp4.mjs` builds `public/exam-studio/ccfp-samp4.json` from source KFP cases (ids kept, original item = Q1); gaps filled via `generate-exam-items.mjs --samp4` into `drafts/ai-generated/exam`, gated, merged by the build script. `CcfpPractice.tsx` gains the four-question player; `SooSampPractice.tsx` is unused behind its redirect and is removed with its route description updated.
- Both readers (practice and mock) updated together, per the known difference between them.
- `src/components/studio/AGENTS.md` updated with the arrangement and Case Materials rules; memory `rules/station-tabs.md` updated ("Case Materials" replaces "Exam Material").
