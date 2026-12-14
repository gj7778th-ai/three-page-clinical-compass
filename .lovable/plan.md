# Write the remaining clinical sheets (adaptive history + five-group Step 11)

## What happens
- 99 of 2,364 sheets already have the new layout; about 2,265 remain.
- Each remaining clinical sheet gets, in the same format as the approved P487 sample:
  - Adaptive history questions: "What brings you in?", then "When did it start?" (acute) or "How long have you had it?" (chronic), tailored clarifiers (SOCRATES for pain only), discriminating questions, systems review. Request and admin visits skip SOCRATES and the discriminating block.
  - Step 11 table: five coloured groups (common, uncommon, rare, not to be missed, masquerades) × five columns, with key features, tests to exclude, management and disposition filled in.
- Non-clinical, admin and ethical sheets get no ABCDE and no Step 11 table.
- Order: owner priority chapters first, then the rest in catalogue order.
- Sheet numbers, links and existing wording elsewhere on each sheet stay unchanged. No extra backup copies.
- Every sheet must pass the content checks (no brand names, no mismatched rows, all medicine classes listed) before it is saved; failures are skipped and listed.

## Cost
- About 0.38 credits per sheet. Your 319 credits cover roughly 800–850 sheets, so this run cannot finish all 2,265.
- Work continues until credits run out, then stops cleanly; the remaining sheets keep the free five-group table built from existing data.

## Checks
- Open a sample of finished sheets (one pain, one non-pain clinical, one request visit) in the browser to confirm both sections show.
- Report how many sheets were written, skipped and left.

## Technical details
- Run `scripts/template-rewrite.mjs --all` in background batches with `TPL_OUT=/tmp/tpl/<batch>`, `TPL_LIMIT`, priority order from `drafts/ai-generated/priority.json`; merge staged results into `src/data/pres` in the foreground, ≤50 per merge, then sync sheet assets.
- Small fix first (known gotcha): share one completeness check so an empty `historyQuestions` list or missing `ddxRows` never counts as finished, in both the skip decision and pre-write validation.
- Stop on payment_required (exit 3); commit after each merged block.
