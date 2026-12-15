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
