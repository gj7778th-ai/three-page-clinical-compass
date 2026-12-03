# Three new reading chapters

## 1. The Art of Consultation (opens the Book)
- New guide page "The Art of Consultation in Medicine" from the uploaded article, all 43 sections across its nine parts, in its own words.
- Placed as a separate first chapter in Part 1, ahead of History Taking; existing chapter and sheet numbers unchanged.
- Contents list, part headings, short dot-point blocks, sample consultation phrases in callout boxes.

## 2. Rural & Remote Medicine
- New chapter built from the 170 CBD case topics (17 curriculum areas), one section per area: key scenarios, how to structure the consultation, differentials, investigations available rurally, retrieval triggers, GP/rural domains.
- Links each section to its matching CBD cases in Exam Studio and to the existing rural retrieval emergency guide (which is expanded with Australian retrieval content: RFDS, PCCM, ACRRM).
- Marked "AI-drafted, unreviewed".

## 3. Genetics, Genomics & Genetic Counselling
- New chapter replacing the "Genes & Chromosomes" label, with sheets on: genetic counselling process, carrier screening, NIPT and prenatal testing, hereditary cancer syndromes (BRCA, Lynch), newborn screening, haemochromatosis, predictive and direct-to-consumer testing, Australian life insurance rules, developmental delay genetics, family history and pedigree drawing.
- Marked "AI-drafted, unreviewed"; generic medicine names only.

## Station check (your question)
- CCE and OSCE already have, per task: an answer box, a dictate button, an examiner prompt tab and an exam-material tab (or "No exam materials" note).
- StAMPS player will be checked and given the same per-task answer box, dictate button, prompt and material tabs if any are missing.

## Technical details
- Static HTML in public/chat-guides (art-of-consultation, rural-remote-medicine, genetic-counselling), listed in src/lib/chatGuides.ts, homed via GUIDE_HOME in src/lib/chapters.ts; S numbers computed from full list, appended to keep existing identifiers.
- Genetics sheets as guide sections, not new P numbers, unless a catalogue entry already exists.
- Browser check of each page and a StAMPS task; add roadmap items.
