# New logo, then the rest of the 23 December orders

## What I checked
- The new diamond logo file has now arrived in the project uploads.
- The old logo is still used on the front page, the Atlas page and the Book page, and as the browser tab icon.
- The shared top bar on every other page shows the words "GP Atlas Vita Clinical Education" with no logo.
- The open items below are the ones still unticked on the project task list.

## Order of work

### 1. New logo (first, saved before anything else)
- Put the new diamond logo in the top-left corner of every page at 7 mm wide, linked to the front page.
- Replace the old logo on the front page, the Atlas page and the Book page.
- Use it as the browser tab icon.
- Keep it 7 mm in print and on phones. At that size the people, heart and frame are clear; the "VCE" letters are very small.
- Check on screen at desktop and phone size.

### 2. Exam stations
- CBD, PESCI, SOO and SAMP: prompts appear only as a bubble after a missed step, up to three, the same as CCE, OSCE and StAMPS.
- Split station tasks that hold five or more jobs into separate tasks of the same content; no question removed, marking unchanged.
- Check the 63 older question pictures one by one for words drawn inside the picture; hide any that give the answer until the answer is checked.

### 3. Assessment layout for interview and questionnaire visits
- List every presentation assessed by interview, questionnaire or GP aid tool (mood, anxiety, memory, alcohol and drug use, development, falls, frailty and similar) and show you the list in the report.
- Give them their own layout: purpose, interview questions, the questionnaire or tool and how to read its score, risk, decision and plan, follow-up. No physical examination and no differentials. Built from each sheet's own words; nothing invented, nothing deleted from the sheet files.

### 4. Pictures and chapters
- Move misplaced pictures: clinical signs to Physical Examination or the Atlas, scans to Radiology; take wrong pictures off presentations.
- Hide blank picture boxes from readers; keep an add-picture space with a caption at the end of each section and chapter.
- Black eye bars on uncovered face photos; eye-condition photos listed for your decision.
- Each article in one chapter only; one History Taking and one Physical Examination chapter; merge chapters 54 and 55 into the main Pathology and Imaging chapter; hide chapters that show "page not found".
- Mnemonics and frameworks: letter and meaning on one line.
- Step 2B layout tidied.

### 5. Content additions
- Emergencies: Australian resuscitation guidelines, anaphylaxis action plan and asthma action plans, from the official Australian sources, cited.
- Genetics chapter: pedigree diagrams and algorithms where needed. EBM chapter: every term and calculation defined with a worked example.
- Longer MCQ stories (three lines minimum), in batches, written at development time only.

## What stays the same
- All numbers, existing content, owner tools and access rules. No AI use in the running app. Nothing published until you say so.

## Checks before I report
- Tests for each rule changed, the build check, and screen checks at desktop and phone size.
- A plain report with exact counts of what was done and what is left.

## Technical details
- Logo: CDN asset pointer src/assets/vce-emblem.png.asset.json; shown in SiteHeader and on "/" with width 7mm; square padded copy at public/favicon.png; old vce-logo imports switched in index.tsx, atlas.tsx, book.tsx.
- Prompt bubble: reuse nextPromptCount and concealDiagnosis in CbdPlayer and CcfpPractice.
- Task splitting at display time in src/lib/stationWorkingPad.ts; bank files unchanged.
- Interview assessment sheets: new hand-checked group in src/lib/assessmentVisits.ts with examination and differential sections suppressed in MixedSheet.

## Size
This is a long list. Each numbered part is saved when finished, so finished parts are safe if credits run short.
