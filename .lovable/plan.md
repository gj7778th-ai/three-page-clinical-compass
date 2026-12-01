# Shorter CCE/OSCE opening briefs, with lab reports in some stations

## What changes
- **Shorter opening briefs:** the brief a candidate reads before a CCE or OSCE station drops from 150–250 words to about **80–120 words**. It keeps age, sex, setting, the reason for the visit and only the key background. Detail that was in the brief moves to where a candidate has to earn it: the patient's answers when asked, the examination findings, and results.
- **Stations stay complex:** they keep 6–8 tasks, the hidden red flag, the complicating factor, the 15–25 item checklist, the critical errors and the model answer.
- **Lab reports:** about **one station in three** gets a realistic lab report, given when the candidate asks for or orders the test. Examples are FBC, UEC/eGFR, LFTs, HbA1c, lipids, TSH, iron studies, INR, urine MCS, troponin and ABG. Each report shows the test, the result, the units, the Australian reference range and an H/L flag. One task asks the candidate to interpret the report, and the checklist marks that interpretation.
- **Stations already rewritten:** about 145 stations were already rewritten with the long briefs. They are shortened in place and some get lab reports, without changing any other part of the station. The rest of the roughly 740 short original stations are then rewritten with the new rules.
- **On screen:** in the station player, the lab report appears as a small coloured table under "Results" with a "Show lab report" button, like the examination findings. Abnormal values are bold red and low values blue.

## Technical details
- scripts/generate-exam-items.mjs: in UP_SHAPE the scenario becomes 80–120 words. Add an optional field `"lab_report":[{"test","result","unit","range","flag":"H|L|"}]`, required on roughly every third station (by batch index), plus a matching task and checklist item. upOk accepts 70–130 words and checks the lab_report shape when present.
- New `--trim` mode: loads items already marked upgraded, asks the writer to shorten only the scenario (and add lab_report on every third), re-checks them, and writes them with the same replaces_scenario so the importer swaps them in place. Counts stay at 601 CCE and 604 OSCE.
- src/components/StationWorkstation.tsx and src/components/studio/StationPlayer.tsx: render `lab_report` as a reveal-on-request table.
- Run --trim, then --upgrade for CCE and OSCE in the background; import with the uploads pool directory, as AGENTS.md requires.
- Check: open one trimmed station with a lab report in the browser, reveal the report, and confirm the brief is under 130 words.
- AGENTS.md: update the --upgrade rule to 80–120-word briefs plus optional lab reports.
