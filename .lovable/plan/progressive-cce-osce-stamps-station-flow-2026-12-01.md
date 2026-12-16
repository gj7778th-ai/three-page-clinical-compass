# Progressive CCE / OSCE / StAMPS station flow

## What the candidate will experience
1. Station opens with the brief and **Task 1 only**, plus its own answer box (type, or dictate with the microphone button where the browser supports it).
2. Candidate clicks **Next**. The answer is checked against that task's checklist.
   - If something vital is missing, an **indirect prompt** appears (e.g. "The patient asks: is there anything else you'd like to know?") with a second box for the follow-up answer or extra questions. Then **Next** again.
   - If nothing vital is missing, the next task appears straight away.
3. Earlier tasks stay visible above, folded and read-only. Timer keeps running.
4. After the last task, **Submit station**.
5. Results page: full marking checklist (tick/cross per item, per task), score and pass/borderline/fail, critical errors with reasons, and a **case summary** of what was required, with the model answer.

Works for original GitHub stations and generated stations; station content itself is not changed. The 4–6 working-pad boxes remain available as rough notes.

## Technical details
- `src/components/studio/StationPlayer.tsx`: replace the all-tasks-at-once list with a step state (`step`, `phase: answer | prompt`), per-task answers and prompt-answers saved to localStorage per station; reuse existing `stages[].prompt` / `patientPrompts` as the indirect prompt text, falling back to a generic examiner nudge built from the missed checklist item (wording never names the answer).
- `src/lib/stationScoring.ts`: add `missedForTask(item, taskIndex, text)` mapping checklist items to tasks (explicit task link, else keyword match, else spread by order) and `scoreStation` returning per-task marks, critical errors and band.
- Case summary built from existing model answer / examiner notes fields.
- Same flow in `StampsPlayer.tsx` and `StationWorkstation.tsx` (generated bank).
- Unit tests for prompt triggering and scoring; browser check of one CCE, OSCE and StAMPS station end to end.
