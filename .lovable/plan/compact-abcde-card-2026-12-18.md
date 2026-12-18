# Compact ABCDE card

## Change
- On the chest-pain master sheet, shrink the Step 1B card by placing the full ABCDE assessment inside a compact dropdown, closed initially.
- Label it **ABCDE — full assessment** with a clear expand/collapse indicator, styled like the existing focused-clarification detail controls.
- Keep **Call for help and 000**, immediate actions, and **000 and transfer if any** red flags visible outside the dropdown. Urgent information must not depend on opening it.
- Preserve every ABCDE letter, label and clinical detail exactly; change presentation only.
- Retain the red arrow to Step 1B, step numbering, navigation and permissions.

## Technical details
- Update the ABCDE list in `src/components/MasterSheet.tsx` to use an accessible disclosure, with compact spacing scoped to the master sheet.
- Retain the existing triage data unchanged. This becomes the ABCDE presentation pattern for the saved clinical master template; do not convert unrelated sheets.

## Checks
- Verify closed and expanded states, keyboard operation and full-detail preservation on desktop and mobile.
- Confirm emergency instructions and transfer red flags stay visible when closed, and the red arrow still reaches Step 1B.
- Check the resulting type/build report. Do not publish automatically.
