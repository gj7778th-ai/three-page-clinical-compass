# Chest pain sheet rebuilt to the master redesign (model for all clinical sheets)

## Scope

- Rebuild the chest pain sheet (P1) so it follows both uploaded documents point by point.
- Build it from shared parts, so the same design can later be switched on for every clinical sheet. No other sheet changes its content in this step.
- Non-clinical sheets: only the top banner changes, to match the clinical one.
- Nothing else is touched: procedures, conditions, Exam Studio, logo, subscriptions, accounts and permissions stay as they are. Nothing is published.

## What changes on the chest pain sheet

### Look and feel (applies to every step)
- Step banners made taller (about 44–52 px on desktop, smaller on phones), bold heading, step number and a medical icon on the left, rounded corners, long headings wrap.
- Content under each banner squeezed: less padding, shorter rows, tighter bullets, wider question and information columns, no empty rows, columns or cards.
- Keyword colours, on words and phrases only, never whole paragraphs:
  conditions purple · medicines emerald · tests royal blue · imaging deep blue · normal values teal · abnormal results dark orange · descriptive words (crushing, tearing, pleuritic, radiating, exertional) magenta · anatomy dark cyan · red flags red · contraindications and serious interactions dark red · cautions dark amber (no yellow) · management dark green · possible answers slate blue · PBS indigo · referral dark blue.
- One shared icon set: well, unwell, emergency, red flag, ABCDE, body systems, history types, examination, ECG, imaging, pathology, blood and urine tests, medicines, injections, procedures, home care, monitoring, safety-netting, follow-up, referral, references, PBS, domains. Labels always stay beside icons.
- Subtle alternating row tints in all tables.

### Section by section
| Section | Change |
|---|---|
| Top banner | Patient's words "Doctor, I have chest pain", clinical title, system, visit type, other wordings, compact |
| Key Objective | Smaller card, short bullet points, keywords coloured, no intro sentences |
| Step 1A | Well / unwell decision kept, with well, unwell and emergency icons; long bold arrow from 1A to 2A that never overlaps text, adapting on tablet and phone |
| Step 1B | Compressed, smaller readable text, numbered actions; all ABCDE, resuscitation, emergency tests and escalation kept |
| Step 2A | Two opening questions only; under question 1 the reply "Doctor, I have been experiencing chest pain."; third generic opener removed. Then numbered chest-pain questions set out as SOCRATES (site, onset, character, radiation, associated symptoms, timing, exacerbating and relieving factors, severity), then red flags, progression, triggers, function and context. Questions in normal weight with coloured keywords. Focused clarification shown only where there is something to say, linked to the conditions it separates |
| Step 2B | Chest-pain risk factors as compact bullets; other histories (medical, surgical, medicines, allergies, family, social, occupational, travel, psychosocial) with icons; possible answers smaller in slate blue; rows tightened; irrelevant categories removed |
| Steps 3–7 | Headings and content kept; cards squeezed; findings highlighted; pictures kept and never overlapping text; sourced accuracy figures only |
| Steps 8–9 | Both kept as separate numbered steps. Chest pain keeps its ECG section; each test shows indication, normal result, key abnormal finding, significance, related condition and next action. ECG strips checked for labelling |
| Step 10 | Squeezed; test names, normal values and abnormal results highlighted |
| Step 11 | Existing five-category matrix kept and tightened. Unique items and links from the removed "similar presentations" section folded in, without duplicates |
| Step 12 | One treatment table: Condition · Medication · Adult dose (route, frequency, duration) · Common side effects · Contraindications and cautions, with first-line, second-line, alternative, allergy and emergency options marked. The mismatched legacy rows found earlier (aspirin under reflux, GTN under pulmonary embolism, non-zoster regimens under shingles) are corrected against Australian sources or flagged, not kept as treatment. Key Medication Tables hold every option per condition, with renal, hepatic, pregnancy, breastfeeding and older-patient notes |
| Step 13 | Two columns: Procedures and clinical interventions (with links to Part 4) · Home care, monitoring, home remedies and self-care. PBS notes at the bottom in small indigo text, only where verified, with source link and check date |
| Step 14 | One compact table: Drug · Indication · Side effects · Interactions · Monitoring; every Step 12 medicine present, duplicates removed, serious effects and interactions highlighted |
| Steps 15–19 | Five separate numbered cards, original headings and content, taller banners, icons, colours, tighter spacing |
| Domains of General Practice | Number "20" removed from the heading; smaller text, numbered domains and items, coloured keywords; content kept |
| Similar presentations | Section removed after its unique content moves into Step 11 |

### One point to confirm when you see it
The current sheets number Steps 15 to 18 and then jump to "20. GP Domains"; there is no Step 19 today. I will keep 15–18 exactly as they are and number the existing "Key Take-Home Points" card as Step 19, placed before Domains. Tell me if Step 19 should be something else.

### Earlier instructions this replaces
- The earlier critique said not to show SOCRATES or PQRST; the new master instruction asks for it, so SOCRATES returns for chest pain.
- The "Other similar clinical presentations" section added earlier is removed, as the new instruction requires.

## Non-clinical sheets
- Top banner only, restyled to match the clinical banner (patient's words, consultation type, same height, colours and icon). No triage, ABCDE or clinical steps added.

## Clinical accuracy
- Every changed dose, interaction, contraindication, reference range and PBS note is checked against current Australian sources (Heart Foundation / CSANZ acute coronary syndrome guideline, Therapeutic Guidelines, Australian Medicines Handbook, RACGP / AJGP, PBS schedule). Anything that cannot be confirmed is flagged for your review rather than invented.
- No original clinical point is dropped; a checklist of every original heading, table row and medicine is compared before and after, and any gap is reported.

## Technical details
- Shared pieces: step banner with icon map and taller style, extended keyword colouring in `src/lib/highlight.ts` (new classes for medicines, imaging, normal, abnormal, descriptive words, anatomy, cautions, PBS, referral), a clinical icon library file, compact table and card styles in `src/styles.css`, all scoped behind one "redesign" flag set for catalogue item 26 now and widened later.
- `src/components/ChestPainSheet.tsx` reworked to the new section layout; Step 12/13/14 tables rendered from `conditionMgmt`, `drugs`, `procedures`, `homeCare`, `homeRemedies`; new authored fields added to `src/data/pres/0026.json` without rewriting existing ones (SOCRATES question set, corrected treatment rows, PBS notes with source and date).
- `ConsultDomains` heading loses "20." via the shared flag; section anchor and navigation id kept.
- `SheetOpening` and `AdminOpening` share one banner style.
- Owner picture and edit tools, saved overrides, P numbers, links and sign-in rules unchanged.
- Tests updated: original-field preservation hashes, SOCRATES coverage of all original questions, Step 12 ↔ Step 14 medicine consistency, no empty columns.
- Checks: signed-in browser run on desktop and phone (all steps present and in order, arrow visible, banners height, tables readable, no clipping), one other clinical sheet and one non-clinical sheet opened, type check, then commit. Audit note updated in `docs/audits/chest-pain-pilot-20261218.md`.
