# GP Atlas only: next work

## 1. 7-step layout on every physical exam page
Every exam page gets the same seven steps, keeping all of its existing words:
1. Preparation
2. General inspection
3. Peripheries
4. Look / Feel / Move / Listen
5. Special tests
6. To complete
7. Red flags

Each step gets a colour tag.

## 2. Accuracy figures with linked studies
Add the sourced sensitivity, specificity and likelihood ratio figures to the sheets that examine those signs: conjunctival pallor, Murphy's, psoas, McBurney, calf difference, straight leg raise and crossed straight leg raise, and Lachman. Unsourced figures stay hidden.

## Waiting on you
- Exam answer explanations: need workspace credit.
- Live payments: need your own live Stripe account.

## Technical details
- Steps are tagged by a post-pass in build-exam-modules.py, using heading keywords only. Words are not changed.
- Accuracy figures use DiagnosticAccuracy with explicit findingIndex values.
