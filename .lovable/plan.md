# Fix EMQs, merge KFP practice into the main KFP bank, longer scenarios

## What I found
- The EMQ bank itself holds 663 sets, all with 8–16 choices and 8–10 cases. So the shortened choice lists you saw happen when the questions are shown, not in the stored sets. Somewhere on screen, the full list gets cut down.
- The older Exam Bank EMQs (204 sets) still have only 4–6 cases and 6–8 choices in their original form.
- EMQ scenarios are too short: the middle one is 41 words (about 2–3 lines), and 1,471 of 5,920 are under 35 words.
- The separate "KFP practice quiz" page is still a page of its own. The merge into the main KFP tab was planned but never finished.

## Plan
1. **Find where choices get cut.** Open EMQs in Exam Studio, the mock exam and any older exam pages. Confirm every set shows all its choices (8–15, or 16 where the set already has 16) and 8–10 cases. Fix any display that shows fewer.
2. **EMQ rules everywhere:** 8–10 cases and 8–15 choices in every set. Older sets with 4–6 cases get extra cases, and sets with fewer than 8 choices get matching extra choices. No existing case is deleted or renumbered.
3. **Scenarios 3–6 lines (about 45–90 words)** for EMQ cases, and for MCQ stems too. Every scenario under 45 words gets a longer version: age, setting, history, examination and results are added, and the diagnosis is never given away. Names already in a scenario stay the same. This replaces the earlier 35–50 word rule.
4. **One KFP bank:** move the practice quiz (count picker, level and topic filters, marked case-by-case quiz) into the main KFP tab of Exam Studio. The old practice address opens the KFP tab. Links in the menus and front page get updated. No practice case is lost, and none is counted twice.
5. **Checks:** a test that fails if any EMQ set has fewer than 8 cases, more than 10 new cases, fewer than 8 choices, or a scenario under 45 words. A browser check of an EMQ set and of the KFP tab, on desktop and phone.
6. Record the new 3–6 line rule in project memory and the project notes.

## Technical details
- The writing happens at development time with the existing writer (scripts/generate-exam-items.mjs, new --emq-lengthen / --mcq-lengthen modes, openai/gpt-6.1-terra). Output goes to drafts/ai-generated/exam and is merged by scripts/import-exam-studio.py, keeping IDs and the original wording where it is not lengthened. The published app makes no AI calls.
- The display check covers src/routes/exam-studio.tsx, src/routes/exam-studio_.mock.tsx and the older exam unit pages.
- KFP merge: the quiz moves from src/routes/exam-studio_.kfp.tsx into the KFP view, and /exam-studio/kfp becomes a redirect.
- The test goes in scripts/ beside the existing exam tests.

## Exam links behind the subscription
- The two Exam Studio links on the front page (the big Exam Studio tile and the text link beneath it) show as locked for visitors without an active subscription. They lead to the subscription page instead. Subscribers, the owner and editors still get the working links.
- Signed-out visitors who open the Exam Studio pages directly, the mock exam included, see the subscription prompt instead of the questions.
- Uses the existing subscription check in src/lib/subscription.ts.
