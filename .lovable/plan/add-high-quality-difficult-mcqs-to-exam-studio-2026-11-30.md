# Add high-quality difficult MCQs to Exam Studio

Current bank: 2,230 MCQs (833 Moderate, 892 Difficult, 446 Very difficult). Target: add 1,000 new MCQs, all Difficult or Very difficult, toward the 5,000 goal.

## What the questions will be like
- Long clinical stems (history, examination, results), no diagnosis in the title or stem.
- Compound, plausible options that pair two actions (e.g. medicine + investigation, procedure + advice), all of similar length and clinically sensible — no throwaway options.
- Mix: diagnosis, next investigation, next management, treatment.
- Topics spread across the RACGP, AMC and RCGP curricula; Australian guidance keyed first (TG, AMH, RACGP), with UK/Canadian/international guidance where relevant.
- Each with a worked explanation, why each wrong option is wrong, and a citation. Marked "AI-drafted, unreviewed".

## Steps
1. Writer runs only Difficult (60%) and Very difficult (40%) levels, with a stricter check: stem ≥ 100 words, 5 compound options, no option far shorter or longer than the rest, explanation covers every option.
2. Run batches in the background until 1,000 new MCQs pass.
3. Re-import into Exam Studio (keeping all existing questions) and spot-check 20 in the bank for quality; drop any that read poorly.
4. Add a "Difficult only" filter so you can practise just these.

## Technical details
- `scripts/generate-exam-items.mjs`: `--levels difficult` flag, compound-option prompt rule, tightened `plausibleMcq`, curriculum topic rotation.
- Import with `scripts/import-exam-studio.py` using the uploads-pool directory so the bank never shrinks.
- Level filter in the Exam Studio MCQ view.

---

# Part B – Richer, harder CCE and OSCE stations (Exam Studio format)

Right now CCE/OSCE case briefs average only about 13 words and 3–4 tasks. The station flow you like stays the same: one task at a time with its own answer box, a prompt when you miss something vital, then the full checklist, detailed model answer and score when you submit.

## What changes
- **Longer, trickier cases**: 150–250 word candidate briefs with past history, medicines, social context, vital signs and results. Competing diagnoses, a hidden red flag, and complications such as comorbidity, an interacting medicine, a patient who resists or misunderstands, or a third party (carer, interpreter, employer).
- **More tasks per station**: 6–8 tasks covering history, focused examination with findings revealed on request, interpreting results, explaining the diagnosis, a shared management plan with medicines and doses, ethical or legal issues where relevant, safety-netting and follow-up.
- **Patient and examiner prompts per task**, written to reveal new information as the case evolves (for example, a result comes back, or the patient adds a new symptom).
- **Fuller marking**: 15–25 checklist items grouped by RACGP domain, with vital steps and critical errors clearly flagged and a model answer for every task.
- **Rewrite all 601 CCE and 604 OSCE** stations to this standard, keeping their numbers and topics. Rewritten stations stay marked "AI-drafted, unreviewed".

## Steps
1. Write 10 sample upgraded stations, check them in the station player, and adjust.
2. Upgrade the rest in background batches, each one checked for length, task count and complete checklist before it replaces the old version.
3. Spot-check 20 in the browser and report the results.

## Technical details
- New `--upgrade` mode in `scripts/generate-exam-items.mjs` that takes each existing CCE/OSCE item and rewrites it in place with the same id and topic. Quality check: brief ≥150 words, ≥6 tasks, prompts per task, ≥15 checklist items, model answer per task.
- The existing task-by-task station player is reused unchanged apart from handling the longer content.
- Roadmap gets this task once build mode starts.
