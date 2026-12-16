# Autism spectrum chapter and developmental delay article

The Book has no autism chapter or clinical guide yet, and there is no developmental delay article. Paediatrics has a "Child development and neurodevelopmental medicine" section with 25 presentation sheets, including "My child may have autism", "I think I may be autistic", late speech, regression, repetitive behaviours and sensory sensitivities.

## 1. New chapter: Autism Spectrum
- It sits under Paediatrics & Adolescents in Part 1 and holds:
  - the autism-related presentation sheets already written (P numbers unchanged): child may have autism, adult "I think I may be autistic", difficulty interacting with other children, repetitive behaviours, sensory sensitivities, sensory feeding difficulties, sleep problems with developmental difficulties
  - the new Autism clinical guide (below)
- The same sheets still appear in their current sections, so no links break.

## 2. Clinical guide: Autism Spectrum Disorder in General Practice
- **Opening and names:** autism spectrum disorder (ASD); older names such as Asperger syndrome, PDD-NOS, Kanner autism and childhood disintegrative disorder.
- **Early signs by age:** red flags such as no babbling or pointing by 12 months, no single words by 16 months, no two-word phrases by 24 months, and any loss of skills at any age.
- **Screening:** surveillance at child health checks; SACS-R and M-CHAT-R/F for toddlers; AQ-10 and RAADS-R for adults.
- **Diagnosis:** Australian National Guideline (Autism CRC 2018) process; DSM-5-TR criteria and support levels 1–3.
- **Differentials and co-occurring conditions:** hearing loss, language disorder, intellectual disability, ADHD, anxiety, epilepsy, fragile X and other genetic causes, sleep and feeding problems.
- **GP role:** referral pathway, NDIS early childhood approach, a care plan, school supports and carer wellbeing.
- **Medicines (generic names only):** for irritability, sleep, ADHD and anxiety (risperidone, aripiprazole, melatonin, methylphenidate, dexamfetamine, lisdexamfetamine, atomoxetine, guanfacine, clonidine, SSRIs), with doses and monitoring.
- **Adults and women:** masking and late diagnosis.
- **Safety-netting and references:** Autism CRC, RCH Melbourne, NICE CG128/CG142, RACGP.

## 3. Clinical guide: Developmental Delay
- **Definitions:** global developmental delay versus specific delays (motor, speech/language, social, cognitive), and intellectual disability.
- **Milestone table, 6 weeks to 5 years:** gross motor, fine motor, speech, social; limit ages and red flags.
- **Assessment:** history (pregnancy, birth, family, consanguinity), growth and head circumference, hearing and vision, neurocutaneous and dysmorphic signs.
- **Tools:** Ages and Stages Questionnaires (ASQ-3), PEDS, Learn the Signs. Act Early.
- **Investigations:** chromosomal microarray, fragile X, TSH, CK in boys with motor delay, lead, iron, metabolic screen when indicated, MRI and EEG through a specialist.
- **Causes:** common, uncommon, rare and not-to-be-missed (hearing loss, neglect, regression, neuromuscular disease, brain tumour).
- **Management and referral:** early intervention, allied health, the NDIS early childhood approach and paediatric referral.
- **Safety-netting and references.**

Both guides carry "AI-drafted, unreviewed".

## Technical details
- Write both guides at development time with `scripts/generate-guides.mjs`, which uses its checkPage gate, into `public/chat-guides/autism-spectrum.html` and `developmental-delay.html`. List them in `src/lib/chatGuides.ts` under a "Paediatrics & Development" group.
- Chapter: add an "Autism spectrum" section to Paediatrics & Adolescents in `src/lib/chapters.ts`. List the existing catalogue numbers there by explicit textbook tag, with no renumbering, and link the guide through GUIDE_HOME.
- Check that `/guide/autism-spectrum`, `/guide/developmental-delay` and the Book chapter open without errors.
