# Scenarios without investigation results

## What changes
1. Ordinary MCQ and EMQ scenarios describe the patient only by symptoms, signs, concerns, ongoing health conditions, medicines and circumstances at home or work. No blood results, scan findings or test values that give the diagnosis away.
2. Exception: items whose whole point is reading a picture, chart, table or pathology report (the ECG, X-ray, spirometry and report questions you asked for) keep that material, because interpreting it is the task.
3. Length stays 35–50 words.

## How
1. Stop the two shortening jobs now running: they keep test results, so their output would need redoing. Keep what they wrote only where the shortened scenario has no test result.
2. Restart one shortening pass for MCQs and EMQs with the new rule: rewrite to symptoms, signs, concerns, background and circumstances, 35–50 words; drop investigation results; same correct answer and options. A check rejects any rewrite that still contains test values (units such as mmol/L, g/L, %, "CT shows", "ECG shows", etc.), or that names the answer. A rejected rewrite keeps the original wording.
3. Also flag existing scenarios that are already short but contain results, and pass them through the same rewrite.
4. Question writers for new MCQs/EMQs get the same rule and check.
5. Rebuild the bank, open EMQ 0005, MCQ 0004 and two other items in Exam Studio to confirm they read well.

## Technical details
- scripts/generate-exam-items.mjs: --mcq-trim/--emq-trim prompt and gate updated (results regex, 35–50 words); writer prompts and plausibleMcq/EMQ gates reject result-bearing stems unless the item has img/table/report flag.
- scripts/import-exam-studio.py: only accept trims passing the same results regex; curriculum/blueprint stripping unchanged.
- Save rule to memory (EMQ spec + exam item rules) and AGENTS.md.
- KFP, CCE, OSCE and StAMPS are not changed (results arrive as later stages there).
