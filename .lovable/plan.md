# Poster-style history and fewer pages per sheet

## Goal
Every presentation sheet (all ~1,100 built, and all future ones) gets a detailed, poster-style history like the cardiovascular poster you sent, and shrinks from 6 pages to 4 with no empty space.

## New 4-page layout

```text
PAGE 1  TRIAGE + HISTORY (poster style)
        Step 1 tabs (unwell/well) | objectives | variant differentials   (top strip)
        History in 3 poster columns:
          col 1 Presenting complaint (SOCRATES) + clarify + discriminating questions
          col 2 Risk factors, PMH, medicines/allergies, family, social, occupational
          col 3 Mental health, sensitive history, systems review, ICE + closing
        each row: question -> "if yes" -> what it points to (red)
PAGE 2  EXAMINATION & TESTS
        exam steps with positive signs + sign photos | bloods | imaging | ECG (only if relevant) | risk score | pathway
PAGE 3  DIAGNOSIS & TREATMENT
        differentials | not-to-be-missed | treatment of each condition (all drug options) | Treatment Extras box
PAGE 4  MEDICINES + CLOSURE
        drug reference table | interactions | special populations
        prevention | education | follow-up/referral | safety-netting | GP domains | take-home | references
```

## Packing rules (to remove empty space)
- Sections flow in balanced columns (newspaper style) instead of fixed stacked boxes, so short boxes sit side by side.
- Empty or very short sections are hidden or merged into a neighbour.
- Each page auto-shrinks text only as far as needed; if a page is still under-filled, the next section is pulled up onto it.
- Page header shows the real page count ("of 4").

## Poster-style history content (credit-free)
- Question groups with icons/colour bands, like the poster: Presenting complaint, Associated symptoms, Risk factors, Past history, Medicines, Family, Social/occupational, Mental health, Systems review, ICE.
- Each group combines the sheet's own data (discriminators, risk factors, opening questions) with the standard question sets already built in, each with an "if yes" inference.
- Built in code from data already on every sheet, so it applies to all presentations at once, with no AI credits.

## Technical details
- `HistoryFull.tsx`: rewrite as a 3-column poster grid with group headers; compact row style.
- `Sheets.tsx`: merge page 1 + 1b into one page; merge medicines (page 5) and closure (page 6) into one page; use CSS columns for masonry-style packing; page count 4.
- `FitSheet`: add a small check that moves overflow sections onto the next page instead of shrinking below a readable size.
- Verify on P399 (sleeping tablets) and P26 (chest pain) with screenshots of each page.
