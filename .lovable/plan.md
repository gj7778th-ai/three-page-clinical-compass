# Specimen sheet: 18-step cascading consultation

Build one specimen presentation sheet, "Doctor, I have pain in my lower right tummy" (acute RIF pain), in the new algorithmic cascading format. Existing sheets stay unchanged until you approve the look.

## What you will see
A new page, Specimen sheet (owner/editor link from the Book), laid out top to bottom as a stepladder. Each step sits on its own plate, joined by a downward arrow. Every plate opens and closes, and there are Expand all, Collapse all and Print (all open) buttons plus a quick-jump strip of step numbers.

```text
Step 1  Triage: does the patient look well?
   ├─ 1a Looks well ──────────────► go to Step 2
   └─ 1b Looks unwell ─► ABCDE ─► stabilise / transfer
                 ▼
Step 2  Complete history (all written as questions)
        2.1 Presenting complaint – SOCRATES questions
        2.2 Discriminating questions table:
            Question | Possible condition | Positive answer means
        2.3 Doctor's own check questions ("Is it appendicitis?",
            "Is she telling me something?", "Am I missing something?")
        2.4 Risk factors   2.5 Past medical & surgical history
        2.6 Medications & allergies   2.7 Family/social history
        2.8 Systems review   2.9 Sensitive/sexual history (if relevant)
        2.10 ICE and closing question
                 ▼
Step 3  Focused examination
Step 4  Positive examination findings and what they mean
Step 5  Investigations (bedside)
Step 6  Pathology
Step 7  Imaging / ECG
Step 8  Working pathway (decision arrows)
Step 9  Risk stratification (Alvarado, AIR score)
Step 10 Working diagnosis
Step 11 Differential diagnosis (common, uncommon, rare,
        masquerades, not to be missed)
Step 12 Treatment
Step 13 Treatment extras if required
Step 14 Drug reference (all classes, generic names, child,
        pregnancy and IV doses)
Step 15 Prevention
Step 16 Patient education
Step 17 Follow-up and safety-netting
Step 18 GP domains, consultation checklist, key take-home points
```

Colours follow the app palette: crimson for Step 1b and red flags, rust/orange for cautions, mint/forest green for management and reassurance; keywords coloured, no yellow.

## Technical details
- Data: `src/data/specimen/rif-pain.json` holding 18 step objects (`n`, `title`, `tone`, `blocks[]` of type questions / table / list / pathway).
- Component: `src/components/CascadeSheet.tsx` (collapsible plates, arrows, quick-jump, print-expand CSS); reusable later for all P sheets, emergencies and pathways.
- Route: `src/routes/specimen.tsx`, owner/editor link in Book; SheetNav top and bottom.
- Content written in own words from RACGP/TG/NICE sources; generic drug names only.
- Check on desktop and phone, then record the format rule in AGENTS.md.

## After your approval of the specimen
Roll the format to presentation sheets in batches, then emergencies and pathways (separate plan).
