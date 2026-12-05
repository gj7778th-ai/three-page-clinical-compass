# Fix task-to-task progress in CCE, OSCE and StAMPS stations

## What is wrong now
- After pressing Next task, the new task opens folded shut ("click to open"), so the station looks frozen after Task 1.
- When a vital step is missed, the first press of Next task only raises the examiner prompt; a second press is needed, which feels like the button does nothing.
- Exam material sits above the answer box, and the examiner prompt only appears after a missed step, not as a tab you can open.
- The Continue / Next task button sits in the middle of a row of other controls.

## Changes
1. The current task always opens fully, and the page scrolls to it.
2. Under every answer box, two tabs: **Prompt** and **Exam Material**. Clicking either shows what is available for that task (or says there is none). They stay on every task until the station is submitted.
3. Next task always moves on with one press. If a vital step was missed, a short note says an examiner prompt is waiting in the Prompt tab, but you are never held back.
4. Back and Next task buttons in their own bar at the bottom right of each task; "Submit station" on the last task.
5. Small task list at the top (Task 1, 2, 3…) to jump between tasks already reached.
6. Same behaviour in the StAMPS player and in timed mock papers, so practice and mock match.
7. Test one CCE, one OSCE and one StAMPS station through every task to submission, on desktop and phone.

## Technical details
- src/components/studio/StationPlayer.tsx: current task as a plain open section (no `<details>`), scrollIntoView on step change; replace the material block and prompt block with a two-tab panel below the textarea; `advance()` no longer returns early on prompt — it records `-prompted` and advances in the same click; add Back.
- Check and align src/components/studio/StampsPlayer.tsx and the mock-paper renderer in src/routes/exam-studio_.mock.tsx (separate task renderer, gotcha #7).
- Station content and marking unchanged.
- Save the "Prompt + Exam Material tabs under every answer" rule to project memory.
