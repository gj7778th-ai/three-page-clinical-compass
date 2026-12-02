# Emergencies chapter — next steps (Exam Studio paused)

Exam Studio work is on hold. The new CCE/OSCE station pages stay as they are; no further exam changes until you ask.

## Steps
1. Write new emergency presentation sheets for the thin categories: abdominal, eye, diabetic/metabolic, sepsis, shock and bleeding, practice/telephone emergencies — new P numbers, emergency layout (ABCDE first when unstable, then SOCRATES → discriminating questions → systems review), marked "AI-drafted, unreviewed".
2. Tighten the category matching on the Emergencies page so each sheet sits in the right category and unrelated sheets drop out.
3. Add the remaining companion modules from the emergency template: emergency ECG guide, paediatric dose calculator by weight, telephone triage script for reception, practice emergency drills and trolley checklist, rural retrieval.
4. Add a short "rapid view" box at the top of each emergency sheet (first 30 seconds, first 5 minutes, team roles).
5. Check: open the chapter, each category, two new sheets and every module in the preview.

## Technical details
- Categories and keywords in src/lib/emergencies.ts; modules as static HTML in public/chat-guides/emergency-*.html listed in src/lib/chatGuides.ts.
- New sheets via scripts/generate-presentations.mjs and the presentation importer; catalogue entries added with new numbers only, no renumbering.
