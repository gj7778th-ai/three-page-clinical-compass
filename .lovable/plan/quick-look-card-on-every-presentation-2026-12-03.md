# Quick-look card on every presentation

Each presentation page (P#) gets a "Quick look" button near the title. Tapping it opens a card over the sheet; tapping outside or Close shuts it. Nothing new is written — the card pulls from what each sheet already contains, so it works for every written sheet at no cost.

## Clinical presentations — card shows
1. Common causes
2. Rarer causes (less common + rare), with masquerades
3. Not to be missed (red-flag conditions)
4. Key questions to ask (the discriminating questions, one line each)
5. Must-do investigations (first-line tests)

## Non-clinical / administrative / ethical presentations — card shows
- A numbered stepwise approach to the problem (taken from the steps already used on those sheets), plus key points to document and when to escalate.
- No causes, ABCDE or clinical lists, in line with the non-clinical rule.

## Behaviour
- Button visible to everyone; card is compact, colour-coded with the same section colours as the sheet, printable.
- If a sheet lacks a section, that row is simply left out.
- AI-drafted sheets keep their "AI-drafted, unreviewed" note on the card.

## Technical details
- New `src/components/QuickLookCard.tsx` (dialog) used in `src/routes/p.$num.tsx` next to the title.
- Clinical: `differentials.common`, `lessCommon`/`rare`, `masquerades`, `notToBeMissed[].condition`, `discriminators[].question`, `investigations` (first tier / first 4–6 items).
- Non-clinical: when `adminKind()` returns a kind, steps from the matching format in `src/data/refs/admin-formats.json`; mental-health sheets fall back to their pathway steps.
- Small test in `src/lib/` for the card-data picker (clinical vs non-clinical selection).
- Browser-check one clinical and one non-clinical sheet.
