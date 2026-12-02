# Fix the emergency sheets

You skipped the question, so this plan covers all four likely problems in one pass. Nothing gets deleted or renumbered.

## 1. Pages that won't open
- Make emergency pages retry a load that fails and show a "Try again" button, so you never get a blank page.
- Give the same failure handling to presentation pages (/p/2621, /p/2622), where "Unable to reach the sheet library" was actually reported.

## 2. Short or missing sections
- Check all 182 sheets against the required sections: 17 for EMG-001–050 and the crisp format for EMG-051–182.
- Rewrite only the sections that are empty or too thin, keep the "AI-drafted, unreviewed" flag, and never overwrite good content.

## 3. Layout
- Tighten spacing, remove empty boxes and keep wide tables (doses, algorithms) readable on desktop and mobile.
- Keep A4 print pages as they are.

## 4. Listing in the chapter
- Open the categories on the Emergencies page by default and show how many sheets each one holds.
- Make sure every EMG sheet is listed under exactly one category.

## Technical details
- Files: src/routes/emergency.$id.tsx, the Emergencies index route, src/lib/sheetAssets.ts, public/emergency/index.json, scripts/generate-emergency-sheets.mjs (adding a --fix-thin mode).
- Audit script: checks each sheet's sections and their length, then writes a report.
- Checks: open a sample of sheets plus every sheet the audit flags, at desktop and mobile sizes.
- Exam Studio stays paused.
