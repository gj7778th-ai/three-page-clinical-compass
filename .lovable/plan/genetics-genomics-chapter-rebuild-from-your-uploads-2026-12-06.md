# Genetics & Genomics chapter rebuild (from your uploads)

## Goal
One full Genetics & Genomics chapter in Part 1 that uses all the text in your uploads (only your prompts are left out). Each consultation page follows the same sheet layout as the rest of the Book. The emergency (ABCDE) step is left out.

## Sources (used in full)
- Create_Inheritance_Picture.pdf (80 pages): the main source
- how_to_counsel_a_patient_who_cones_in_pasted.md: the 18 scenarios, the framework and the checklist
- Inheritance_of_Genetic_Diseases_Infographic.png: used as the main picture, unchanged
- general-genetics-gps.pdf, the Leichhardt genetic testing PDF, the GPSA teaching aid and the pharmacogenomics webcast handbook

## Pages in the chapter
1. Chapter opening: how to use the chapter, plus the infographic
2. Drawing and reading a pedigree: symbols, step-by-step building, the 16-point checklist, common traps and a blank worksheet that you can download
3. Inheritance patterns and recurrence risks: all 6 patterns, with worked risk examples
4. Directory of 95 inherited conditions: genes, tests and key features for each, grouped into 8 groups
5. Types of mutation, and which test finds which change
6. GP article on genetic tests: a full list of tests (karyotype, FISH, CMA, MLPA, panels, exome and genome sequencing, repeat-expansion tests, methylation tests, NIPT, carrier screening and pharmacogenomics), plus Medicare and cost notes, insurance rules, referral routes and sources
7. 18 counselling consultations, each on its own page: scenario, history, pedigree, genes and tests, risk explanation, the doctor and patient dialogue word for word, options, referral, safety-netting and follow-up
8. The 10-step consultation framework, the 17-point checklist and the GP decision pathway

The 50 consultation pages that already exist stay in place. Where they cover the same topic as a scenario, they are merged into the scenario page with no text lost. Page numbers and links stay the same.

## Change orders still open
- Re-check the change-order PDF against the app, and fix any small items that are still not done in Part 1, guides or Exam Studio
- Parts 4 and 5, the food plate and Aesthetic Medicine stay on hold

## Owner tools
- Edit and Delete buttons at the top and bottom of every Genetics page, shown only to you

## Checks
- A word-count check that compares each source with the pages built from it, to confirm nothing is missing
- Each page is opened in the preview on desktop and phone, and the work is saved

## Technical details
- Extend scripts/build-genetics-chapter.py so it reads the extracted source text deterministically and writes to public/chat-guides/genetics-*.html, with the list in src/lib/chatGuides.ts and S numbers left unchanged
- The infographic becomes a CDN asset pointer under src/assets/chapters
- Extend scripts/test_new_guides.py with checks that every source text block is present and that no ABCDE section appears
