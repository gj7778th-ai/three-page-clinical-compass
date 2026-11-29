# Physical examination sheets built from your chat modules, with the pictures

## What you will see
The Physical Examination chapter in Part 4 becomes a set of full examination sheets, one for each system. Each topic in the chapter opens its sheet. Every sheet has:

1. How to do the examination, step by step (inspection, palpation, percussion, auscultation and special tests), with consent and chaperone notes for intimate examinations.
2. A findings table: each finding, what it means, and its likelihood ratio where known.
3. The pictures for that system, under "Examination Pictures – Normal & Positive Findings".
4. Key history questions, differentials, first tests, red flags and links to related presentations.
5. References to Australian sources.

The text comes from the examination modules you wrote in our chats on 26 November. That covers spine, hip, knee, ankle, foot, heart, lungs, abdomen, urinary, male and female reproductive, eye, ENT, mouth, head, eyes, ears, nose and throat (HEENT), gait, central and peripheral nervous system, peripheral vascular with ABI, general physical, mental state, newborn, child, development and behaviour, speech and language, and obstetric and gynaecological examination. Wherever a module left something out, I'll fill the gap and mark that part "AI-drafted, unreviewed", as for the other sheets.

Your history module ("All types of histories", 14 types) will also go into the History Taking chapter. It will link to each matching examination sheet.

## Where the new pictures go
| Picture | Sheet |
|---|---|
| Cardiovascular examination guide | Heart (Cardiovascular) |
| Peripheral nervous system guide | Nervous system: peripheral |
| Respiratory examination findings | Lungs (Respiratory) |
| Chest and respiratory examination guide | Lungs (Respiratory) |

The 27 pictures already on the system sheets move with them into the matching chapter sheets. The older system-poster pages stay open at their current addresses so no links break.

## Technical details
- Recover full module text from chat messages #2162, #2164 and #2166 (saved copies in /tmp/tool-results/chat-history) into `drafts/chat-extracts/exam-modules/`. Then convert it deterministically into static HTML sections (`src/data/refs/exam-<slug>.html`), loaded on demand like the other guides and kept out of the server bundle.
- Map each Physical Examination topic in `SKILLS` to a poster key. Add the poster entries still missing (resp exists; add pns, gait, gut, male, female, gyn, neonate, child, development, speech, general, vascular) to `EXTRA_POSTERS`, and attach plates from `PLATES`.
- Upload the four new pictures with lovable-assets into `src/assets/exam-plates/`, skipping exact duplicates by hash. Add them to `cvs`, `resp` and a split `pns` entry.
- In the Physical Examination chapter of `src/routes/book.tsx`, link each topic to its sheet. Existing S numbers stay unchanged.
- Check several sheets in the browser for text, the findings table and loaded pictures. Commit the work.
