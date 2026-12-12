# Fix question/task types for EMQ, KFP, CCE, OSCE, StAMPS, CBD and PESCI

## What you will see
- The "Question type / task" list in Exam Studio shows real counts for EMQ, KFP, CCE, OSCE and StAMPS instead of zeros or greyed-out choices.
- CBD and PESCI pages get the same task list, so cases can be filtered by history, examination, investigations, initial/further management, emergency, referral, communication and the other task types.
- No question, answer or marking text changes.

## Steps
1. Make the task reader look at every place a format keeps its tasks: EMQ instructions, themes and case lead-ins; KFP question prompts and sub-questions; CCE candidate tasks; OSCE and StAMPS task lists and candidate instructions; CBD and PESCI case questions.
2. Add the task drop-down to the CBD and PESCI pages, kept in the page address like the other filters.
3. Extend the existing small test so each format returns at least one real task type and answer keys stay unchanged.
4. Check in the running app, signed in as you: pick a task in each of the seven formats and confirm matching items appear.

## Technical details
- `src/lib/questionTasks.ts` `taskTypes()`: add `candidate_tasks`, `candidate_task`, `tasks`, `instruction`, `instructions`, `theme`, `vignettes[].lead_in`, nested `questions[].question/prompt/task` strings; still never read explanations/answers.
- `src/routes/exam-studio_.cbd.tsx`, `src/routes/exam-studio_.pesci.tsx`: add `task` search param + `<select>` from `QUESTION_TASKS` with live counts, filter via `matchesTask`.
- `src/lib/questionTasks.test.ts`: one case per format.
