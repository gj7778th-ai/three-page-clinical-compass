# GP Atlas / Exam Studio round-the-clock agents — safety stage

The requested combined OpenAI API allowance is **US$25 per calendar month** for both agents together. **Paid scheduled generation is NOT enabled.** The legacy main-branch GP Atlas schedule was disabled on 17 November 2026 to prevent its former US$1,000/run estimate cap from allowing unexpected spending. The original proposal was hourly validation. Consolidation keeps the checks manual-only, on the selected revision, without model API calls or GitHub writes; the historical $25 proposal is not a verified or newly activated spending cap.

## Why paid execution is blocked

- The existing Atlas generator calls the **Lovable AI gateway** using `LOVABLE_API_KEY`, while its workflow checks for `OPENAI_API_KEY`. The credential and pricing paths do not agree.
- Existing token accounting is **after** the API response, so a cost threshold is not a hard spend limit.
- A reliable shared monthly ledger with atomic reservations for **both** agents is not implemented. An in-repository ledger alone would not account for other users of the same API project.
- Model price entries in `scripts/atlas/config.json` are unverified and cannot safely guarantee the budget.
- Exam Studio's production generator is not yet established/tested.

## Requirements before enabling paid runs

1. Use one dedicated provider API project for both agents, with a verified provider-side **hard spend limit** of US$25/month (or a prepaid balance that cannot exceed US$25). If the provider only offers soft alerts, do not claim a hard ceiling.
2. Implement a central atomic budget reservation ledger with monthly reset and explicit per-agent attribution. Include retry costs and any gateway charges. Fail closed when usage is unknown or telemetry is missing.
3. Confirm current model prices, credentials, token accounting, provider billing and API gateway, then test both agents with mock mode and a manually authorised tiny paid batch.
4. Ensure all generation is written only to unique review branches and draft PRs, with clinical review required; no automatic merge, deploy, or public release.
5. Only after these controls pass, introduce staggered hourly or two-hourly paid batch workflows. Never turn on both paid schedules by merely changing a config boolean.

## Safe mode

The workflow `.github/workflows/atlas-24h-safe.yml` performs manually dispatched structural checks of existing clinical JSON and Exam Studio test suite. It does **not** generate new content or incur model API charges. The workflow has no schedule. The current configuration is preserved; paid generation must remain disabled unless separately authorised and validated.
