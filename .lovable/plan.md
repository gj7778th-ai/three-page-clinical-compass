# Exam Studio: continue the Candidate / Examiner rebuild and fix Patient Summaries

This continues the plan you approved earlier today. Only Exam Studio is touched.

## Where it stands

Checked just now:

- Saved already: the rule for the two arrangements (Candidate only – Self-practice; Candidate + Examiner – Two-person examination) and what each side may see, the standard Patient Summary rows, and the blue Candidate / purple Examiner colours.
- Not yet on any screen: the start choice, the Candidate and Examiner tabs, the new subtabs, the Patient Summary table, the Case Materials table and name, and the four-question SAMP screen. None of the saved groundwork has been run or checked yet.

## What will be built now, in this order

### 1. Start choice and blue / purple tabs
On CCE, OSCE, StAMPS, SOO, CBD, PESCI and SAMP the opening timing card gets two buttons:

- Candidate only – Self-practice: no Examiner tab; a help prompt appears as a bubble only after a saved answer misses a step (up to 3, indirect).
- Candidate + Examiner – Two-person examination: a blue Candidate tab with no prompts, marking or model answers, and a purple Examiner tab that holds them; the examiner's ticks are the mark.

The old small Examiner switch is removed.

### 2. Subtabs
- Candidate: Station Overview · Patient Summary · Case Materials · Station Tasks
- Examiner: Station Overview · Patient Summary · Case Materials · Examiner Instructions · Examiner Prompts · Marking & Assessment · Expected Responses

CBD and PESCI keep their own rating categories.

### 3. Patient Summaries – fixed where applicable
- Every station shows one standard table: Patient, Setting, Presenting complaint, Relevant history, Medicines, Allergies, Examination findings, Investigation results, Other.
- Rows are filled only from that station's own sentences. Nothing is invented.
- "Where applicable" is applied like this:
  - A row with nothing in the case is left out on the candidate side rather than shown empty; the examiner side shows it as "Not stated in this case".
  - A station with no patient (for example a pure ethics, administrative or colleague discussion) shows no Patient Summary tab at all.
  - Anything that names the diagnosis is kept off the candidate's summary until Submit.
- Faults found while filling the tables are corrected at display time without changing the stored stations: text placed in the wrong row, the same sentence repeated in two rows, role-player or examiner wording leaking into the summary, and run-on text shown as points.
- You receive a list per format: how many stations have each row filled, which stations have an almost empty summary, and which were treated as "no patient". Writing new summary wording for the thin ones is a separate step for you to approve, because it adds clinical text.

### 4. Case Materials
- "Exam Material(s)" and "Materials" become **Case Materials** everywhere, including mock exams.
- Shown as a table: Type · Item · Detail. The per-task release buttons stay.

### 5. Mock exams
Same names and tables; candidate view only until Submit paper.

### 6. SAMP: one scenario, four questions, two formats
- Tabs: Station Overview · Clinical Scenario · Question 1–4 · Patient Summary · Case Materials.
- A switch chooses Selectable answers (pick 1–5, "Select N" stated) or Written / listed answers (up to five numbered lines per question).
- The 50 cases that already hold four questions in their source are built first, with no new writing.
- The other 249 cases have one question each. Their three extra questions (about 747) are written at development time in batches of 50, pass the usual quality checks, and are listed for your review. Existing case numbers, the current question (it becomes Question 1) and saved progress are kept. The CFPC sample paper is a style guide only.

### 7. Small fixes
- The remaining "AMC OSCE" label becomes "AMC Clinical".
- The leftover "ISCE/OSCE" wording in the unused SOO/SAMP page is removed with that page.
- StAMPS keeps its 3-question rural GP viva; KFP is not touched.

## Checks before I report it finished
- On screen, desktop and phone, one original and one generated station in each format: Candidate only shows no Examiner tab; the Candidate tab in two-person mode shows no prompt, marking point or model answer before Submit; the Examiner tab shows them all.
- A scan of every station confirming no diagnosis word from the title appears in the candidate's Patient Summary or Case Materials.
- Patient Summary: no empty rows on the candidate side, no repeated sentences, no summary tab on stations without a patient.
- Every finished SAMP case has exactly four questions in both formats.
- Existing scoring tests still pass; new tests for the visibility rule, summary rows and SAMP marking.
- Saved progress and mock history open as before.
- A report of exact counts. Nothing is published without your word.

## Technical details
- `src/lib/examArrangement.ts` (exists) drives StationPlayer, StampsPlayer, CbdPlayer, CcfpPractice and the mock route; `stationMode.ts` scoring unchanged.
- `StationCaseTabs.tsx` rewritten to take `side` and render the subtab sets inside `.side-candidate` / `.side-examiner` (tokens already in `src/styles.css`).
- `src/lib/patientSummary.ts` (exists) gains: row de-duplication, role-player/examiner filtering, `hasPatient()` and candidate-side omission of empty rows, all through `concealDiagnosis` before submit; `scripts/audit-patient-summaries.ts` writes the audit to `docs/audits`.
- `caseMaterials.ts` / `stationMaterial.ts` return typed rows; bank files stay byte-identical.
- SAMP: `scripts/build-ccfp-samp4.mjs` → `public/exam-studio/ccfp-samp4.json` (ids kept, original item = Q1); gaps via `generate-exam-items.mjs --samp4` into `drafts/ai-generated/exam`, gated and merged by the build script; `SooSampPractice.tsx` removed.
- Practice and mock readers updated together.
- `src/components/studio/AGENTS.md` and memory `rules/station-tabs.md` updated (arrangements; "Case Materials").
