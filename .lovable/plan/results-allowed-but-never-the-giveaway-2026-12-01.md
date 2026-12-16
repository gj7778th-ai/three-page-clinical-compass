# Results allowed, but never the giveaway

## Rule
- Scenarios (MCQ, EMQ, and new CCE/OSCE/StAMPS briefs) may include test results, but no result may on its own give the diagnosis or answer away (for example a positive troponin for a heart attack question, or "CT shows appendicitis"). The diagnosis must come from reasoning over symptoms, signs, concerns, background, circumstances and non-decisive results.
- Length stays 35–50 words; image, chart and pathology-report items keep their material.

## Steps
1. Stop the two rewrite jobs now running (they strip every result). Keep the rewrites they already made only where they read well and stay under 50 words; the rest are redone.
2. Change the shortening instruction: keep useful, non-decisive results; remove or soften any result that directly confirms the answer; never name the answer.
3. Replace the blanket "no results" check with: under 50 words, answer not named, and no result phrase that states the diagnosis ("shows/confirms/consistent with <answer>").
4. Restart one MCQ and one EMQ pass with the new instruction, then rebuild the bank.
5. Update the station writer rule the same way for new CCE/OSCE/StAMPS stations; existing stations stay as they are.
6. Open EMQ 0005, MCQ 0004 and two other items in Exam Studio to confirm.

## Technical details
- scripts/generate-exam-items.mjs: remove RESULTS from trim todo and gates; add a giveaway check (answer text or its key words after "shows|confirms|consistent with|diagnostic of"); update prompts and RULES.
- scripts/import-exam-studio.py: drop the RESULTS filter on trims; keep the 50-word cap.
- Update memory and AGENTS.md wording to "results allowed, never diagnostic giveaways".
