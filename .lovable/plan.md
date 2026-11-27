# Save the two latest presentations into the app

## What you will get
- "My teenager wants to talk about gender identity" (P1059) becomes a real, openable sheet in Paediatrics & Adolescents.
- A new presentation, "Doctor, I can't stand the way my face looks" (body dysmorphic disorder), is added to Mental Health with its own P number, and can be opened from its chapter.
- Both use the mental health format: SOCRATES-style opening where it fits, then discriminating questions and systems review, then MSE, risk assessment, capacity/consent, psychosocial and family frameworks. No ABCDE, no clinical disease template.
- Medicines listed in full by generic name with doses, child/adolescent and pregnancy notes, adverse effects, interactions and monitoring; all synonyms and eponyms; full differentials; Australian GP domains, safety-netting and references.

## Steps
1. Write the gender identity sheet from the drafted content, using the existing sheet layout.
2. Add a catalogue entry for the body dysmorphic disorder presentation, tagged to the Mental Health chapter, and give it the next free P number without renumbering anything.
3. Write its sheet from the drafted content.
4. Copy both sheets to the served data folder and register them in the sheet list.
5. Open both sheets in the preview and confirm they show in the right chapter with all sections.

## Technical details
- Files: src/data/pres/2695.json, new src/data/pres/<next n>.json; catalogue.json entry with s="@Mental Health and Psychological Presentations" (match existing chapter name in chapters.ts); presentation-numbers.json gets the new P id appended.
- Rendering through the mental-health/non-clinical path in nonClinical.ts; check routing test still passes.
- Clinical, prescribing and legal content comes from chat drafts and still needs your review against current Australian guidance.
