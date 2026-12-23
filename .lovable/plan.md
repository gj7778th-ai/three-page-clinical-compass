# Remaining orders: Emergencies action plans and EBM definitions first

## What I found

- Emergencies has eleven modules (life support, airway, medicines, ECG and others). None holds the Australian CPR flowcharts, an anaphylaxis action plan or asthma action plans. The life support module is short: five headings only.
- The three asthma tool posters you uploaded sit in GP Aids, as you asked on 20 December. They stay there; Emergencies will link to them rather than move them.
- The EBM chapter is your own full chapter (17 sections, unchanged words) plus calculators and a question book. Many terms have a definition but the calculation is shown only as a worked number, without the formula written out, each symbol named, or how to read the result. For example, number needed to treat appears as "1 / 0.04 = 25" with no general formula or rounding rule.

## Step 1. Emergencies: action plans module

A new Emergencies module, "Resuscitation, Anaphylaxis and Asthma Action Plans", listed with the other modules and found by the Emergencies search.

- **Cardiopulmonary resuscitation**: basic life support, adult advanced life support, paediatric advanced life support and newborn life support, each as numbered steps in my own words, with a link to the official Australian and New Zealand Committee on Resuscitation flowchart.
- **Anaphylaxis**: recognition, immediate actions, adrenaline dose by age and weight, positioning, repeat dosing, observation and discharge; links to the official Australasian Society of Clinical Immunology and Allergy action plans (general, per injector device, and first aid plan).
- **Asthma**: first aid steps (4 x 4 x 4), written action plan zones, when to call an ambulance; links to the National Asthma Council action plan library, plus links to your three asthma posters in GP Aids.
- Every dose and threshold is taken only from the official page opened at build time, with the title, organisation, version date and link recorded. Anything I cannot open is written as "not read" with a link only.
- The official plan pictures are copyright. I will check each organisation's reuse terms; where copying unchanged is allowed the plan is shown on the page, otherwise it is a link only. No redrawn or generated copies.
- The module shows the Emergencies review status like the other emergency pages.

## Step 2. EBM: terms and calculations defined

Your chapter words stay untouched. Under each section heading I add a "Terms and calculations" panel:

- Term in bold, with other names (for example positive predictive value, precision).
- Plain-language definition in one or two sentences.
- Formula written out in full, with every symbol named (true positives, false negatives, control event rate and so on).
- One worked example with the numbers shown step by step, using the same 2 × 2 table throughout a section.
- How to read the result, and the common mistake (for example hazard ratio is not cumulative risk; odds ratio overstates relative risk when the outcome is common).
- Rounding and reporting rule where one applies (number needed to treat rounded up, time frame always stated).

Covered: all measures in Sections 2 to 12 and 15 (descriptive statistics, incidence and prevalence, sensitivity, specificity, predictive values, accuracy, likelihood ratios, pre-test and post-test odds, event rates, relative and absolute risk, numbers needed to treat and harm, odds and hazard ratios, p-value, error types, power, confidence interval, correlation, area under the curve, screening biases). A single alphabetical glossary with jump links is added at the top of the chapter.

Each formula is checked against two standard sources and by a test that recomputes every worked example.

## Step 3. The rest of the list, in this order

1. Assessment layout for interview and questionnaire visits (purpose, what is known, adaptive questions, tool and scoring, risk check, decision, plan); no examination, no differentials. Sheets chosen from a hand-checked list.
2. Step 2B cleaner layout: check on screen and finish.
3. Pictures: move misplaced pictures to Physical Examination or Atlas, radiology pictures to Radiology; black eye bars on uncovered face photographs; check the 63 older question pictures for burned-in words; picture space also in mock papers.
4. One home per article: remove duplicate listings, keep the most relevant chapter, old links still open.
5. History Taking chapter: general questions and the framework chooser; replace "Always execute SOCRATES first".
6. Longer question stories for short MCQs, in batches, no runtime cost.

## Checks before I report

- New tests for the action plans module (sections present, sources recorded, no brand rule except device products) and for every EBM worked example.
- Both pages opened on desktop and phone width.
- Nothing published.

## Technical details

- `scripts/build-emergency-action-plans.py` writes `public/chat-guides/emergency-action-plans.html` (deterministic, sources in a `SRC` list); entry added to `src/lib/chatGuides.ts` under "Emergencies in Primary Care" and aliases in `src/lib/emergencySearch.ts`.
- `scripts/ebm/04_Terms_and_Calculations.json` holds the panels; `scripts/build-ebm-chapter.py` inserts each panel after its matching heading between markers, leaving `01_Chapter.md` unchanged; `scripts/test_medical_statistics.py` extended to recompute examples.
- Rules added to `public/emergency/AGENTS.md` and `scripts/AGENTS.md`.

## Not changed, needs your word

- Subscription page still shows two plans (200 and 500 dollars) while you earlier asked for tiers of 200, 350, 200 and 150. I am leaving it until you say which to keep.
