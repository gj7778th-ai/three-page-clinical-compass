# Autosave station answers

## What you get
- Every typed or dictated answer in Exam Studio stations is saved on this device as you go, and comes back when you return to the same station after leaving the page or refreshing.
- A small "Saved" note appears under the answer box; "Restart" clears the saved answers for that station.
- Saved answers stay on your device only (nothing extra stored online, no cost).

## Current state (checked)
- CCE, OSCE and StAMPS stations already save task answers on the device.
- CBD and PESCI cases and the station workstation do not save, so answers are lost on refresh.

## Steps
1. CBD / PESCI: save answers per case after each change (typing or dictation), restore when the case loads, clear on restart or after submission review is reset.
2. Station workstation: same save/restore for its answer box.
3. CCE / OSCE / StAMPS: keep the existing save; make sure dictated text is saved the same way as typed text, and add the "Saved" note.
4. Small test: an answer saved, page reloaded, answer restored; restart clears it.

## Technical details
- Shared hook `useAutosave(key, value)` in src/lib (debounced localStorage write, SSR-safe read in useEffect).
- Keys: `gp_atlas_cbd_answers_v1_<bank>_<id>`, `gp_atlas_workstation_v1_<id>`; existing `gp_atlas_task_pad_v1_<id>` unchanged.
- Files: CbdPlayer.tsx, StationWorkstation.tsx, StationPlayer.tsx (note only).

# Also queued: Step 11 Clinical Decision Matrix (from your upload)
- Step 11 on clinical sheets becomes five coloured groups: Common (green), Uncommon (amber), Rare (purple), Must not miss (red), Masquerades (blue).
- Each row: condition, cardinal features, tests with expected results, brief management, disposition (who/where/how urgent/follow-up).
- Groups fold on screen and print fully expanded; rows don't split across pages.
- Existing differential words stay; the new columns come from each sheet's own data, checked so every column belongs to the same condition. Full rewriting of the remaining sheets needs AI writing credit (the last background run stopped partway).
- Not shown on paperwork, counselling or medicolegal sheets.
