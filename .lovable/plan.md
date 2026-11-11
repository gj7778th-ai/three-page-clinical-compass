# Continue writing all missing sheets

Writing is already running in the background (1,352 presentation sheets now exist; 457 conditions).

## Order
1. Sleep Medicine (done except one insomnia sheet, retried automatically)
2. Domestic Violence & Abuse chapters (in progress)
3. Every remaining presentation in catalogue order, including Ramadan fasting with diabetes
4. Then all condition sheets, in the existing condition format

## Rules applied to every sheet
- Same layout and sections as existing sheets (Step 1 well/unwell, history, exam, investigations, differentials, management, all medicines, GP Domains, safety-netting)
- Every medicine class listed with doses; generic names only (vaccine brands allowed)
- Failed sheets retried automatically up to 3 times

## Technical details
- Writer: scripts/atlas/generate.py via the built-in AI service, lower-cost Gemini Flash model (not Astra)
- Progress checkpointed after every sheet; restartable if the workspace idles
