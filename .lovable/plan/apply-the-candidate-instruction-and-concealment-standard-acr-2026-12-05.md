# Apply the candidate instruction and concealment standard across Exam Studio

## Goal
Every CCE, OSCE, StAMPS, CBD and PESCI case shows only neutral, candidate-facing information before submit: role, setting, patient age/gender, a neutral reason for attending, tasks and time. Diagnosis, red flags, expected tests, marking and examiner material stay hidden until submit.

## Steps
1. Audit (read-only first): scan every station and case in the bank for titles and candidate briefs that name the condition, list differentials, name the tests to order, or hint at the answer. Produce a count per format and a short list of examples.
2. Neutral titles: replace revealing titles with "Case N" or "age-sex with neutral complaint" wording. Keep every station ID, number and original wording of the case body unchanged (original CCE/OSCE format rule).
3. Candidate briefs: rewrite only the opening brief lines that give the answer away, using the standard's wording (role, setting, neutral complaint, tasks, time). Allowed exceptions stay: an already-disclosed chronic illness review, discussing supplied results, or a named procedure.
4. Hide-until-submit check: confirm role-player script, hidden agenda, examiner prompts, model answers, marking checklists and critical fail gates show only after submit in practice mode and timed mock mode, for all five formats.
5. Writer rules: add the standard to the exam style guide so future generated items follow it, and extend the giveaway check to station titles and briefs.
6. Verify: open one case of each format on desktop and phone, through to submit; run exam tests.

## Technical details
- Rewrites stored as override files merged by scripts/import-exam-studio.py (originals untouched, IDs stable); rebuild public/exam-studio chunks.
- Giveaway check extended in scripts/generate-exam-items.mjs; style rule in scripts/exam-style-guide.md.
- Check both StationPlayer (practice) and the timed mock renderer, since they read stations separately.
- PESCI case 98 (minor confidentiality/capacity) added from the chat draft, following the same standard.
