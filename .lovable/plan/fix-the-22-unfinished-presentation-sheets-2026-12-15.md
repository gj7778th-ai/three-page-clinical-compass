# Fix the 22 unfinished presentation sheets

## Correction
Earlier I quoted internal file numbers, not the P numbers you see in the book. The 22 sheets are listed below by P number. None of them is a duplicate: no other sheet in the book has the same title.

| P | Presentation |
|---|---|
| P237 | Penis swelled and bent after a popping sound during sex |
| P239 | Foreskin stuck behind the head of the penis |
| P244 | Penis bends and hurts on erection |
| P972 | Cyberbullying |
| P1021 | Teenager cutting their arms |
| P1675 | "He grabbed me by the neck" |
| P1793 | Assaulted in custody, needs medical assessment |
| P1817 | Physically assaulted |
| P1818 | Sexually assaulted, needs medical care |
| P1824 | Threatened or intimidated |
| P1826 | Injuries that may need forensic documentation |
| P1829 | Workplace or institutional assault |
| P1832 | Safeguarding arrangements and referral services |
| P1894 | Young person discloses a possibly exploitative relationship |
| P2039 | Partner controls money, phone or healthcare |
| P2042 | Partner physically assaulted me |
| P2046 | Injuries, not safe to explain how |
| P2057 | Documenting injuries and disclosures |
| P2070 | Sexually exploited by someone I depend on |
| P2141 | Suicidal thoughts after bereavement |
| P2211 | Distressing sexual urges or behaviours |
| P2369 | Use of family genetic samples (Indigenous data governance) |

## What gets fixed
Each sheet gets the new-format parts the other sheets already have, and keeps its existing content.
- **The 3 clinical sheets (P237, P239, P244):** the adaptive history questions, the five-group Step 11 table and patient-group rows.
- **The 19 safeguarding, mental health and ethical sheets:** steps adapted to the scenario: safety and immediate risk, disclosure and consent, documentation, legal and mandatory-reporting duties, referral and support, and follow-up. They get no ABCDE and no Step 11.

## Why it failed before and what changes
The old method asked for everything in one long answer, which got cut off. The new method writes each sheet in three small parts (history questions, the table, the variant rows), checks each part, and stops after two failed tries. If a sheet still fails, I'll tell you which one.

## Steps
1. Remove the "keep original" lock I added for these 22.
2. Run the three-part update on all 22, in the background, saving after each sheet.
3. Check each update keeps the original content and passes the sheet checks, then add it to the book.
4. Open one clinical sheet, one safeguarding sheet and one mental health sheet on screen.
5. Report the results by P number.

## Technical details
- `scripts/template-rewrite.mjs`: delete `KEEP_ORIGINAL`; add a `--parts` mode that calls the writer separately for `historyQuestions`, `ddxRows` (template A only) and variant rows, each with a small output, and merges them into one `template` before `checkTemplate`.
- Merge with `scripts/merge-template-batch.mjs` (add-only), then sync sheet assets, run the tests and commit.
- In future messages, quote P numbers from `src/data/presentation-numbers.json`.
