# Build more sheets

Current state: about 1,372 of 2,113 presentations and 457 of 4,658 conditions are written.

## Option A — OpenAI on GitHub (your API key, no Lovable credits)
1. Raise the manual batch cap in the GitHub workflow from 5 to 200 items per run (with the US$ spend cap raised to match, default US$5 per run).
2. Turn on the daily schedule (10:00 AM Melbourne), presentations first in list order, then conditions.
3. Each run still saves to a separate branch with a draft pull request you approve; nothing is auto-merged.
4. You start the first 200-item run from the GitHub Actions page; I check the results afterwards.

## Option B — Write here with Lovable AI (uses Lovable credits)
1. Write the next chapter of missing presentations (starting P#1245, then Urogenital, Gynaecology onward) in batches of ~25.
2. Validate each sheet with the existing checks before saving.

Recommended: Option A, since it does not spend your Lovable credits and runs while you are away.

## Technical details
- Edit `.github/workflows/atlas-batch.yml` (count max 200, add `schedule: cron "0 23 * * *"`), `scripts/atlas/config.json` and the hard cap in `scripts/atlas/generate.py`.
- Keep mock default off only for scheduled runs; keep no-overwrite, duplicate and validation guards.
