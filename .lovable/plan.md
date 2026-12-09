# Step 2: Move presentations and articles into their proper chapters

Only this step. After it I stop and ask you what to do next. Picture-heavy chapters stay on hold.

## What changes

1. **Empty the mixed "General & Undifferentiated" chapter** and move each of its 22 presentations to the chapter it belongs in. Numbers (P#) and links stay the same.

| Presentation | Moves to |
|---|---|
| I feel unwell / unwell for several days / change in usual health | Infectious Diseases (fever and acute illness group) |
| I feel weak and have no energy / tired all the time / generally weak | Haematology & General Medicine (tiredness group) |
| I have unexplained weight loss (#5) | Digestive System (your choice) |
| I have lost my appetite (#18) | Digestive System (your choice) |
| I have gained weight unexpectedly | Endocrine & Metabolic |
| Fever / chills and shivering / night sweats / swollen glands | Infectious Diseases |
| Dizzy and light-headed | Neurology |
| Body aches / unexplained pain | Musculoskeletal (pain group) |
| Thirsty all the time | Endocrine & Metabolic |
| Passing urine more often | Kidney & Urology |
| Symptoms but don't know what is wrong / several symptoms, want a check-up / worried about serious illness / second opinion | Preventive Health & Health Checks |

   If a named chapter doesn't exist under that exact name, the presentation goes to the closest existing chapter, and I'll list each one in my reply.

2. **Remove the old Chapters 3 and 4** once they're empty. Chapter numbers after them are recounted automatically.

3. **Articles first, then presentations, in every chapter.** Each chapter page opens with a "Reading" list of the guides and articles that belong to it (for example, the cannabis guide in Therapeutics, telehealth guides in Telehealth, the genetics master guide in Genetics), followed by its presentations.

4. **Every presentation opens when clicked**, whether the link uses the sheet's P number or its catalogue number.

## Check
- Open the Book: no General & Undifferentiated chapter, and the moved sheets appear in their new chapters with the same P numbers.
- Click 10 moved sheets and confirm each opens, with Prev/Next working.
- On phone and desktop, check that a few chapters show Reading first, then Presentations.

## Technical details
- First, confirm which rendered chapters are 3 and 4 in `src/routes/book.tsx` order.
- Relocate by setting `s: "@<Chapter name>"` in `src/data/catalogue.json` (the explicit textbook tag the resolver already prefers). `presentation-numbers.json` is unchanged; drop the "General & Undifferentiated" entry and its fallback in `src/lib/chapters.ts` (the fallback goes to "Miscellaneous").
- Map guides to their home chapters (extend `GUIDE_HOME` in `chapters.ts`, plus chatGuides/pathways group), shown as a Reading block above the presentation list in Book.
- `/p/$num`: resolve the display P# through `presentation-numbers.json` when it isn't a catalogue ID.
- Add tests: no item resolves to the removed chapter; moved IDs keep their P numbers; `/p/<P#>` resolves to the correct catalogue item.
