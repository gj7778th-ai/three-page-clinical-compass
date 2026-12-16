# Catch-up: items missed over the last 3 days

I went back through every request from 10–13 Dec and checked the app for each one. Most are in place. These were missed or are only half done.

## To fix now
1. **Vertigo examination sheet (your request on 12 Dec).** The step-by-step manoeuvres were written in our chat but never added to the sheet. Only Epley is on it; Lempert (barbecue roll), Gufoni and Yacovino are missing. Add all four, each with its steps, which canal it treats and what a good response looks like, below the canal-by-canal nystagmus table.
2. **ABCDE still appears on mental health sheets.** Your rule says mental health and non-clinical sheets must not show the "Patient looks unwell → ABCDE" box. Non-clinical sheets already drop it, but Psychiatry & Mental Health sheets still show it. Hide it on routine mental health sheets and keep the mental state examination and risk assessment in its place. Acute danger (suicide risk, overdose, delirium) keeps its own safety box.
3. **Diabetes "my blood sugar is high" sheet (P186).** Your diabetes rule asks for: how to step up medicines, when to start insulin, starting doses by age, weight and kidney function, carbohydrate counting, low-GI foods, adjusting insulin to carbohydrates, and treating high sugars. P186 has only a one-line mention of carbohydrate counting. Add the full set, with doses checked against the AMH and Australian diabetes guidance.
4. **Task list cleanup.** Pallor and Murphy's sign are now done, so take them off the list. Psoas and McBurney's stay on it.

## Still waiting on something only you can supply
- Answer explanations for about 1,200 MCQs, 21 KFPs and 393 EMQ sets: waiting on workspace credit.
- Live payments: waiting on you connecting a live Stripe account.
- Psoas and McBurney's figures: the 1996 review gives no numbers in its summary, so they stay off until another source is confirmed.

## Needs your decision (not changed)
- **Subscription page.** On 10 Dec you listed tiers at $200, $350, $200 and $150. The page currently shows only two plans: Introductory $200 and Standard $500. Tell me which you want before I change prices.

## Technical details
- Vertigo: add a manoeuvres section to the vertigo module source and rebuild it with scripts/build-exam-modules.py, so the change is not erased on the next rebuild.
- ABCDE: add a mental-health check next to isNonClinical in src/lib/nonClinical.ts, with an acute-risk exception, and gate Step 1B in Sheets.tsx on it. Add a test.
- P186: edit src/data/pres/0186.json, using generic names only.
- Update roadmap.md and commit.
