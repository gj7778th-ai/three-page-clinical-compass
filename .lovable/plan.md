# Fix Dictate and Exam Material in Exam Studio

## What I found
- **Dictate:** the button relies on the browser's built-in speech typing. It has no error handling. If the microphone is blocked, the browser refuses, or the phone stops listening, nothing happens and no message is shown. On browsers without speech typing (e.g. Firefox, some phones) the button silently disappears.
- **Exam Material:** the material text is there (e.g. CCE-ADV-001 has "Observations: BP 94/62; HR 124; SpO2 88%…"). But opening the tab only shows small label buttons. The text appears only after a second click on a label. Clicking that label again hides it, which looks like nothing happened. In CBD/PESCI the "Show exam material" button also appears on tasks that have none.

## Fix
1. **Dictate (CCE, OSCE, StAMPS, CBD, PESCI):**
   - Ask for microphone permission on first press.
   - Show "Listening…" while it works.
   - Show a plain message when it fails: microphone blocked, no speech heard, or not supported in this browser with "use Chrome or Edge, or your keyboard's mic key".
   - Keep listening until Stop is pressed (restart automatically if the browser stops early).
   - Add the Dictate button to CBD/PESCI answer boxes, which mention dictation but have no button.
2. **Exam Material:**
   - Opening the tab shows every material for that task straight away, each under its own heading (Observations, Results, ECG…), with no extra click.
   - Each item is marked as viewed for the results summary.
   - In CBD/PESCI, hide the material button on tasks with no material.

## Checks
- A component test renders a station with material: open the Exam Material tab and the observation text is visible.
- A test for Dictate: unsupported browser shows the message; a blocked mic shows the blocked message.
- Browser check of the station player where reachable without a subscriber sign-in; otherwise the tests above.

## Technical details
- src/components/studio/DictateButton.tsx: onerror/onstart handlers, status text, auto-restart in onend while active, try/catch around start(), always render (disabled with tooltip text when unsupported).
- src/components/studio/StationPlayer.tsx: material tabpanel renders all `mats` with headings; on opening the tab, mark `${key}-mat-${i}` = "seen" so the summary counts them.
- src/components/studio/CbdPlayer.tsx: add DictateButton beside the textarea; render the material button only when `t.material.length`.
- Tests in src/test/stationMaterialPanel.test.tsx and src/test/dictateButton.test.tsx.
