# Switch the sheet writer to ChatGPT (mini)

## Goal
Write all remaining presentation and condition sheets with ChatGPT's lower-cost mini model instead of Gemini, in exactly the same format as the existing sheets.

## Steps
1. Stop the current Gemini background writer cleanly (sheets already written are kept — about 1,427 presentations).
2. Change the writer's model to ChatGPT mini (`openai/gpt-5.4-mini`), billed to your workspace AI credits — no ChatGPT account or key needed.
3. Write 5 test sheets first and check they have every section (objectives, triage, history, exam, investigations, differentials, management, all medicine classes with doses, GP Domains), generic names only, no unwanted brand names.
4. If the test passes, restart the background writer: remaining presentations first (including failed ones, up to 3 retries), then all conditions.
5. Open a few new sheets in the app to confirm they display correctly, and report progress.

## Rules kept
- Same multi-page layout; Dilemmas/paperwork sheets keep their shorter layout.
- Every medicine class listed with doses, child/pregnancy/IV; generic names only except Australian vaccine brands.
- Australian sources (RACGP, AJGP, TG, AMH, etc.).

## Notes
- Thousands of sheets still use many credits and many hours; the writer can stop when the workspace goes idle — say "continue" to restart.
- If the mini model's sheets look weaker than Gemini's in the test, I'll tell you before continuing.
