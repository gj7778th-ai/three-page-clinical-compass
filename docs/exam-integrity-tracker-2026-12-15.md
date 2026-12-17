# Exam integrity review tracker

Working branch: `audit/exam-integrity-2026-12-15`, PR #28. Keep draft until independent clinical review and successful checks. No automatic merge.

## Batch 1 continuation

- [x] Inspect PR #28 and existing OSCE allocation. The allocation contains 150 designated licensing IDs; remaining IDs are postgraduate targets. Clinical calibration remains outstanding.
- [x] Review and expand CBD-002 through CBD-005. Address renal monitoring and hyperkalaemia, febrile arthritis and rheumatic fever, chronic ear discharge, and bronchiectasis with haemoptysis. Add staged findings and observable marking points. Physician review pending.
- [x] Synchronise CBD question index for changed questions.
- [x] Fix stale case loads and cross-case autosave in the shared CBD/PESCI player. Interactive verification pending.
- [x] Add branch checks for tests and build. First run found two stale test expectations. Corrected the index test to exclude the separate lengthening overlay and the safety label test to check the current formative wording.
- [x] Tests and production build passed on commit `ecac71ee6a178d61cabfebf819fb4e15d9a07ad0`: [Actions run](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49526756062). Earlier failed runs were corrected.
- [ ] Independent physician review of all edited cases, particularly drug dosing, emergency care and local referral pathways.

## Batch 2 continuation

- [x] Review CP-K1 and CP-K2 chest pain KFP scenarios, answer keys and option counts. Align reperfusion and exercise advice with checked guidance. Physician review pending.
- [x] Check Australian ACS guidance at https://www.heartfoundation.org.au/for-professionals/acs-guideline and ESC myocarditis guidance at https://www.escardio.org/news/news-room/congress-news/2025-guidelines-myocarditis-pericarditis/.

## Batch 3 continuation

- [x] Expand CBD-006 and CBD-007 with antenatal and cardiovascular findings, management and escalation criteria. Physician review pending.
- [x] Correct EN-K1 and EN-K2 endocrine KFP keys and expand EN-C1 and EN-C2 CCE scenarios and marking.
- [x] Replace generic marking in CCE-00001 and CCE-00002 with case specific criteria. Physician review pending.
- [x] Fix station answer storage identity and reset state on case changes.
- [x] Add `scripts/audit-exam-integrity.mjs` for ID, index and reviewed case structure checks.
- [x] Expand CBD-008 and CBD-009 with alcohol withdrawal and paediatric skin infection safety criteria. Physician review pending.
- [x] Expand postgraduate OSCE-B42-006, OSCE-B46-054 and OSCE-B43-002 using the scenario overlay. Licensing allocation unchanged.
- [x] Improve wrapping and accessible previous/next labels in chapter and sheet navigation.
- [x] Structural audit, tests and build passed on earlier batch commits [run 19](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49528898918) and [run 21](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49528993274).
- [x] Additional OSCE and CBD changes passed structural audit, tests and build in [run 25](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49529805045).

Guidance consulted for this batch includes the Australian CVD Risk Guideline (https://www.cvdcheck.org.au/overview), Australian pregnancy testing information (https://www.health.gov.au/sites/default/files/2025-09/fact-sheet-health-tests-during-your-pregnancy.pdf), eviQ neutropenic fever guidance (https://www.eviq.org.au/clinical-resources/oncological-emergencies/123-neutropenic-fever-patient-evaluation-risk-as), Queensland early pregnancy loss guidance (https://www.health.qld.gov.au/__data/assets/pdf_file/0033/139947/g-epl.pdf), and American Thyroid Association postpartum thyroiditis information (https://www.thyroid.org/postpartum-thyroiditis/).

## Remaining work

- [ ] Inventory and clinically review remaining CBD, PESCI, CCE, StAMPS, KFP and OSCE cases in batches by ID.
- [ ] Expand incomplete scenarios with relevant findings and investigations. Review every licensing OSCE for AMC/PLAB level and every other OSCE for postgraduate depth.
- [ ] Audit drug doses, contraindications, interactions and monitoring against current authoritative sources. Record uncertainty and source dates.
- [ ] Check marking criteria for relevance, duplication, unsafe rewards and consistency with case findings.
- [ ] Review navigation, responsive layout, accessibility and display across application routes.
- [ ] Verify reference links and clinical applicability for each reviewed case. Record physician sign-off separately.
- [ ] Run tests and build after each batch and record results.

## Sources checked for this batch

- KDIGO CKD guideline: https://kdigo.org/guidelines/ckd-evaluation-and-management/
- Queensland Health hyperkalaemia: https://www.health.qld.gov.au/clinical-practice/guidelines-procedures/medicines/safety/electrolyte-disturbances/hyper
- Australian ARF and RHD guideline: https://rhdaustralia.org.au/arf-rhd-guidelines/
- Queensland paediatric CSOM referral guidance: https://www.health.qld.gov.au/cpc/ent/perforated-eardrumchronic-suppurative-otitis
- TSANZ bronchiectasis resources: https://thoracic.org.au/clinical-documents/bronchiectasis/

These edits are educational drafts and require independent physician review before clinical use.

## Batch 4 continuation

- [x] Review PESCI-003 through PESCI-008. Add targeted findings and immediate escalation guidance for acute heart failure, high-risk syncope, suspected DVT and pulmonary embolism. Physician review pending.
- [x] Add task-specific marking drafts for STAMPS-B45-045 and STAMPS-165. The player uses authored criteria when present and retains its existing fallback for other cases.
- [x] Extend structural checks to the reviewed PESCI cases and the two StAMPS rubrics.
- [x] StAMPS player changes passed audit, tests and build in [run 38](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49530687659).
- [ ] Obtain physician review of the emergency cases and confirm local medication protocols.

Sources checked on 15 December 2026

- Long QT and inherited arrhythmia guidance https://academic.oup.com/eurheartj/article/43/40/3997/6675633
- NSW alcohol withdrawal guidance https://www.health.nsw.gov.au/aod/professionals/Publications/clinical-guidance-withdrawal-alcohol-and-other-drugs.pdf
- NSW acute heart failure standards https://aci.health.nsw.gov.au/networks/cardiac/resources/heart-failure-standards/acute-symptoms-treatment
- TSANZ acute oxygen position statement https://onlinelibrary.wiley.com/doi/full/10.1111/resp.14218
- Austroads fitness to drive guidance https://austroads.gov.au/publications/assessing-fitness-to-drive/ap-g56/cardiovascular-conditions/general-assessment-and-management-guidelines

Additional VTE guidance checked https://www.mja.com.au/journal/2019/210/5/new-guidelines-thrombosis-and-haemostasis-society-australia-and-new-zealand

## Batch 5 continuation

- [x] Refine CCE-039 medication and driving safety, and the BRCA2 uncertain-variant case with Australian life insurance protections.
- [x] Check Dementia Australia assessment guidance https://www.dementia.org.au/professionals/assessment-and-diagnosis-dementia
- [x] Check eviQ genetic testing guidance https://www.eviq.org.au/cancer-genetics/adult/genetic-testing-for-heritable-pathogenic-variants/620-brca1-brca2-and-palb2-genetic-testing
- [x] Check Genomics Australia insurance guidance https://www.genomicsaustralia.gov.au/individuals/genetic-testing-and-life-insurance and the 2026 legislation https://www.legislation.gov.au/C2026A00035/asmade/text
- [x] CCE and VTE changes passed checks in [run 41](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49531213690) and [run 40](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49530902301). Physician review remains pending.

## Batch 6 continuation

- [x] Correct KFP-00501 option placement and stage-specific scoring for suspected ketoacidosis during SGLT2 inhibitor treatment.
- [x] Check Australian Diabetes Society emergency guidance https://www.diabetessociety.com.au/guideline/emergency-management-of-hyperglycaemia-in-primary-care/ and TGA product information https://www.tga.gov.au/sites/default/files/2024-08/auspar-sidapvia-240814-pi.pdf.
- [x] Add tests for the 150 unique licensing OSCE IDs and their presence in the packaged banks. This allocation remains provisional pending clinical calibration.
- [x] Staged KFP scoring and OSCE allocation tests passed in [run 47](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49531957909).

## Batch 7 continuation

- [x] Correct option feedback and explanations for KFP-00502 through KFP-00505.
- [x] Check Royal Children's Hospital guidance on pyloric stenosis and seriously unwell neonates https://www.rch.org.au/clinicalguide/guideline_index/Pyloric_Stenosis/ and https://www.rch.org.au/clinicalguide/guideline_index/Recognition_of_the_seriously_unwell_neonate_and_young_infant/
- [x] Check pregnancy VTE guidance https://wnhs.health.wa.gov.au/~/media/HSPs/NMHS/Hospitals/WNHS/Documents/Clinical-guidelines/Obs-Gyn-Guidelines/Venous-Thrombosis-and-Embolism-Prevention-and-Management.pdf
- [x] Inventory, structural audit, tests and production build passed in [run 49](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49532914045).

## Inventory and verification

- [x] Add `scripts/report-exam-inventory.mjs` and run it in branch checks. It reports raw source and generated counts, indexed CBD/PESCI counts, licensing IDs and authored StAMPS marking drafts. Displayed totals can differ after scenario deduplication.
- [ ] Confirm latest inventory, audit, tests and build.
- [ ] Continue case-by-case clinical review. Structural checks and draft marking do not establish clinical approval.

### Raw inventory from run 49

| Format | Original rows | Generated rows | Generated rows sharing an original ID |
| --- | ---: | ---: | ---: |
| KFP | 951 | 1,305 | 624 |
| CCE | 503 | 783 | 500 |
| OSCE | 501 | 961 | 500 |
| StAMPS | 501 | 747 | 500 |

CBD has 170 indexed cases and PESCI has 100. Raw rows include overlaps and precede scenario deduplication. The 150 licensing IDs are covered by allocation tests. These counts describe inventory, and do not indicate clinical review completion.

## Batch 8 continuation

- [x] Add a heuristic feedback scan in `scripts/triage-exam-feedback.mjs`. [Run 50](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49533630104) passed the scan, audit, tests and build.
- [ ] Review 721 generated KFP rows flagged for a mismatch between explicit feedback labels and answer indices. This raw count includes rows that overlap originals and requires manual triage.
- [x] Add displayed-original KFP overlays for KFP-B44-055, KFP-B36-011, KFP-B44-068 and KFP-B44-069. Align clinical options and feedback, preserve IDs and record sources. Physician review pending.
- [x] Add tests for the KFP overlay IDs, option counts and answer bounds.
- [x] KFP overlay audit, tests and build passed in [run 55](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49539185734).

- [x] Refine KFP-00006 emergency assessment and safety planning after non-fatal strangulation. Check NSW ACI guidance https://aci.health.nsw.gov.au/networks/eci/clinical/tools/non-fatal-strangulation. Physician review pending.
- [x] Latest inventory, triage, audit, tests and build passed in [run 58](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49539679908).

## Batch 9 continuation

- [x] Correct displayed KFP-B44-078, KFP-B33-034, KFP-B39-023, KFP-B32-020, KFP-B36-001, KFP-B44-076, KFP-B35-027, KFP-B29-011 and KFP-B32-014. Add case-specific options, explanations and source links. Physician review pending.
- [x] Suppress contradictory explicit KFP option feedback in practice and exclude affected attempts from progress tracking pending review.
- [x] Separate original-first displayed candidates from raw generated rows in feedback triage. Counts precede scenario deduplication and user edits.
- [ ] Confirm latest branch checks and review remaining flagged cases.
- [ ] Continue clinical review across all formats. Current patches are educational drafts awaiting physician sign-off.

Sources checked include the RCH paediatric DKA and vomiting guidelines, EAN/PNS Guillain–Barré guidance, Australian ACS guidance, Coeliac Australia testing guidance, Safer Care Victoria hypertension in pregnancy, and Queensland Health hypercalcaemia guidance. Links are stored with the relevant KFP overlays.

## Batch 10 continuation

- [x] Correct feedback for KFP-00014, 00020, 00029, 00054, 00057, 00064, 00079, 00084, 00092, 00095, 00096, 00105, 00111, 00119 and 00123.
- [x] Refine clinical actions for severe asthma, live vaccine counselling, persistent septic shock, upper airway obstruction and anaphylaxis. Physician review pending.
- [x] Export the original-first KFP review queue as a GitHub Actions artifact. [Workflow run](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49546983258).
- [x] Remove redundant generic domain entries when case-specific station marking is available.
- [x] Latest feedback changes, audit, queue export, tests and build passed in [run 60](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49548111079). Continue reviewing the exported queue and remaining formats.

Quiz scoring now excludes explicitly conflicting questions from the displayed total as well as progress tracking. The queue flags missing option feedback and explicit label/key conflicts. It precedes scenario deduplication and does not assess clinical correctness. Cases without flags still need clinical review.

## Batch 11 continuation

- [x] Expand KFP-005 through KFP-024 with case-specific options, feedback, explanations and references. Preserve original identifiers and required selection counts.
- [x] Address emergency assessment and escalation for cauda equina syndrome, sepsis, ACS, ectopic pregnancy, asthma, giant cell arteritis, hyperkalaemia, postpartum haemorrhage, stroke, anaphylaxis, severe foot infection, postpartum psychosis and acute limb ischaemia.
- [ ] Confirm [run 80](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49550061637) audit, tests and build.
- [ ] Obtain independent physician review of the revised cases, including medication use and local escalation pathways.

References are linked in each case overlay. The revisions are educational drafts. Continue the remaining case-by-case review across formats.

## Batch 12 continuation

- [x] Review CCE-001 through 005, 009 through 011, and 018. Replace generic rubrics with case-specific criteria and model answers, preserving available marks and original IDs.
- [x] Add task-specific StAMPS rubrics and source links for STAMPS-001, 003, 005, 007 and 009.
- [x] Preserve StAMPS references and review status in the original-case loader.
- [x] Add CCE and StAMPS overlay tests for source IDs, mark totals or task coverage.
- [x] KFP-005 through 024 passed audit, tests and build in [run 80](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49550061637).
- [x] Inventory, triage, structural audit, tests and production build passed in [run 87](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49551132341).
- [ ] Obtain independent physician review of all revised cases and local medication protocols. Remaining cases and full clinical calibration of the 150 licensing stations remain open.

Clinical references are recorded in the case overlays. Reviewed source material includes Australian ACS, heart failure, delirium, alcohol withdrawal, bowel investigation, acute asthma, major trauma, paediatric sepsis, stroke, postpartum haemorrhage and severe pre-eclampsia guidance. All marking changes are educational drafts.

## Batch 13 continuation

- [x] Expand OSCE-013, 018, 025, 026, 027, 028, 043 and 047 with clinical findings, actor prompts, targeted marking and guidance links.
- [x] Preserve original station identifiers and examination tags. These edits leave the 150-ID licensing allocation unchanged.
- [x] Inventory, triage, audit, tests and build passed in [run 88](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49551987244).
- [ ] Obtain physician review and calibrate station difficulty against AMC/PLAB and postgraduate expectations.

## Batch 14 continuation

- [x] Review CBD-010 through CBD-019. Correct medication review, withdrawal, overdose, hyperthermia, bleeding, oxygen fire safety, suicide risk and septic shock guidance.
- [x] Review PESCI-011 through PESCI-020. Align respiratory and emergency management with case findings, add specific marking points and link guidance.
- [x] Include the new cases in the structural audit. Questions and identifiers remain aligned with the case indexes.
- [x] Show clinical references and pending physician review in the CBD/PESCI results. Make station reference links clickable and improve focus when changing tasks.
- [x] Inventory, audit, tests and build passed in [run 118](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49703621988).
- [ ] Continue clinical review of remaining cases and verify drug doses and interactions individually. All revised recommendations require independent physician review.

## Batch 15 continuation

- [x] Expand postgraduate OSCE-S004, S005, S016, S019 and S025: severe asthma in pregnancy, infant sepsis, childhood dehydration, testicular torsion and exertional heat stroke.
- [x] Add case findings, staged tasks, specific marking, critical errors and linked clinical guidance. Preserve original IDs and exam tags.
- [x] Add structural checks for these five expansions.
- [x] Inventory, audit, tests and build passed in [run 120](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49704422813).
- [ ] Obtain independent physician review of recommendations and local protocols. Continue the remaining scenarios and verify the clinical level of the 150 licensing cases.

## Batch 16 continuation

- [x] Expand postgraduate OSCE-S030 through S034: ruptured ectopic pregnancy, stroke, adult ketoacidosis, severe preeclampsia and anaphylaxis.
- [x] Add staged tasks, specific findings, targeted marking, critical errors and source links. Include adrenaline dosing and a monitored magnesium protocol example.
- [x] Extend the structural audit to these five cases.
- [x] Inventory, audit, tests and build passed in [run 122](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49704995604).
- [ ] Obtain independent physician review, including medication protocols and the clinical level of all remaining stations.

## Batch 17 continuation

- [x] Add case specific StAMPS marking, model guidance and references for STAMPS-010 through 014: DKA, upper GI bleeding, anaphylaxis, ectopic pregnancy and meningitis.
- [x] Extend structural checks to the five StAMPS rubrics.
- [x] Inventory, audit, tests and build passed in [run 124](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49705441552).
- [x] Add an OSCE review queue grouped by target level, with flags for missing expansions, references and generic marking. Publish it as a CI artifact.
- [ ] Review remaining cases and validate clinical recommendations and examination level with physicians.

## Batch 18 continuation

- [x] Add specific marking and clinical references for STAMPS-015 through 024.
- [x] Cover hyperkalaemia, dehydration, respiratory failure, withdrawal, torsion, septic arthritis, family violence, postpartum psychosis, paediatric DKA and limb ischaemia.
- [x] Extend structural checks. Independent physician review remains pending.
- [x] Inventory, audit, tests and build passed in [run 49976090415](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49976090415).

## Batch 19 continuation

- [x] Add specific marking and references for STAMPS-025 through 029 covering heat stroke, asthma, paediatric sepsis, hyperkalaemia and snake envenomation.
- [x] Extend structural checks through STAMPS-029.
- [x] Inventory, audit, tests and build passed in [run 49785397396](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49785397396).
- [ ] Continue remaining cases and obtain independent physician review.

## Verification follow-up

- [x] Resolve regression failures in KFP overlay checks, diagnostic findings, emergency review status and source synchronisation.
- [x] Synchronise generic medicine names in seven presentation sheets and their published assets.
- [x] Check approximate difficulty distribution while retaining exact count validation.
- [ ] Continue case by case clinical review and independent physician review.

## Batch 20 continuation

- [x] Expand STAMPS-030 through 039 with specific marking and guidance for ectopic pregnancy, stroke, DKA, severe preeclampsia, anaphylaxis, neonatal distress, torsion, gastrointestinal bleeding, acute agitation and adolescent suicide risk.
- [x] Extend structural checks through STAMPS-039.
- [x] Inventory, audit, tests and build passed in [run 49976090415](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49976090415).
- [ ] Continue remaining case reviews and independent physician verification.

## Batch 21 continuation

- [x] Expand STAMPS-040 through 044 for acute limb ischaemia, sepsis, open fracture, recurrent hypoglycaemia and suspected meningococcal disease.
- [x] Extend structural checks through STAMPS-044.
- [x] Inventory, audit, tests and build passed in [run 49976564815](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49976564815).
- [ ] Continue clinical review and obtain independent physician verification.

## Batch 22 continuation

- [x] Expand STAMPS-045 through 049 for palliative breathlessness, urosepsis, heat stroke, COPD respiratory failure and postpartum psychosis.
- [x] Extend structural checks through STAMPS-049.
- [x] Inventory, audit, tests and build passed in [run 49978650446](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49978650446).
- [ ] Continue clinical review and obtain independent physician verification.

## Batch 23 continuation

- [x] Expand STAMPS-050 through 054 for threatened airway, meningococcal sepsis, snake envenomation, asthma and STEMI.
- [x] Add specific marking, references and structural checks through STAMPS-054.
- [x] Inventory, audit, tests and build passed in [run 49980965637](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/49980965637).
- [ ] Continue case review and obtain independent physician verification.

## Batch 24 continuation

- [x] Expand STAMPS-055 through 059 for ruptured ectopic pregnancy, neonatal hypoglycaemia, stroke, DKA and stimulant toxicity.
- [x] Add case-specific marking, linked guidance and structural checks.
- [x] Inventory, audit, tests and build passed in [run 50048552914](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/50048552914).
- [ ] Continue clinical review and obtain independent physician verification.

## Batch 25 continuation

- [x] Expand STAMPS-060 through 064 for chronic ear discharge, obstructed labour, gastrointestinal bleeding, anaphylaxis and eclampsia.
- [x] Add specific marking, linked guidance and structural checks.
- [x] Inventory, audit, tests and build passed in [run 50048820292](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/50048820292).
- [ ] Continue clinical review and obtain independent physician verification.

## Batch 26 continuation

- [x] Expand STAMPS-065 through 069 for septic arthritis, suicide risk, limb ischaemia, hypernatraemia and carbon monoxide exposure.
- [x] Add case specific marking, guidance and structural checks.
- [x] Inventory, audit, tests and build passed in [run 50049320013](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/50049320013).
- [ ] Continue clinical review and obtain independent physician verification.

## Batch 27 continuation

- [x] Expand STAMPS-070 through 074 for intussusception, open fracture, latent TB assessment, hypoglycaemia and acute angle closure.
- [x] Add case specific marking and linked guidance.
- [x] Inventory, audit, tests and build passed in [run 50049511821](https://github.com/gj7778th-ai/three-page-clinical-compass/actions/runs/50049511821).
- [ ] Continue clinical review and obtain independent physician verification.
