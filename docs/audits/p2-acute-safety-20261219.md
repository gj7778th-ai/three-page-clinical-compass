# P2 chest tightness — limited acute safety correction, 19 December 2026

Catalogue 27, P2. Existing ID, history, structured template, examination and reference data retained except the targeted corrections described below. This is **not** a complete clinical or medicines review, and does not activate the bespoke P1 redesign.

## Corrections and source trail

| Area | Corrected issue | Verified source |
|---|---|---|
| Triage, ECG and pathway | Do not delay ambulance transfer for a score, ECG or GP troponin if ACS is suspected. Recognise ACOMI beyond a generic ST threshold; normal ECG is not sufficient for exclusion. | [Heart Foundation/CSANZ Australian ACS guideline 2025](https://www.heartfoundation.org.au/for-professionals/acs-guideline), assessment and diagnosis, primary care setting and ACOMI recommendations |
| Troponin and anaemia | Distinguish acute myocardial injury from acute MI; use the sex- and assay-specific reference limit and validated acute-care diagnostic pathway. Anaemia alone is not MI. | ACS guideline 2025, biomarkers and MI definition |
| HEART | Remove fixed percentages and implied GP discharge advice. Score retained for teaching as part of appropriate acute-care pathways. | ACS guideline 2025 primary care setting |
| Initial suspected ACS management | Distinguish GP aspirin and symptom relief from specialist-led P2Y12, anticoagulant, IV opioid and reperfusion protocols; account for suspected aortic dissection and bleeding. | ACS guideline 2025, [ANZCOR initial medical therapy](https://www.anzcor.org/home/acute-coronary-syndromes/guideline-14-2-acute-coronary-syndromes-initial-medical-therapy), [NSW ACI acute aortic syndrome](https://aci.health.nsw.gov.au/networks/eci/clinical/tools/aortic-dissection) |
| Oxygen | Remove the outdated routine high-flow threshold; use hypoxaemia-guided target for ACS, with a separate hypercapnia-risk target. | ANZCOR 14.2 and ACS guideline 2025 |
| PE | Elevated D-dimer is not diagnostic; use a validated clinical probability pathway; high probability generally requires imaging directly. Pregnancy requires a separate pathway. | [RACGP AJGP Pulmonary embolus (2022)](https://www1.racgp.org.au/getattachment/b4728028-fa9c-47f5-91d2-21739e97b273/Pulmonary-embolus.aspx) |
| Other not-to-be-missed diagnoses | Remove advice suggesting absence of classic clinical signs can exclude acute aortic syndrome, tension pneumothorax or oesophageal perforation. | NSW ACI, [Ambulance Victoria ALS/MICA CPG 2025 Chest Injury P0802](https://www.ambulance.vic.gov.au/sites/default/files/2025-11/ALS-MICA-CPG-November-2025.pdf), [WSES oesophageal emergencies guideline](https://pmc.ncbi.nlm.nih.gov/articles/PMC6544956/) |
| Patient advice | New or otherwise concerning acute chest tightness must not wait ten minutes or rely on response to nitrate. | ACS guideline 2025 and primary care transfer recommendations |
| Care plans | Remove retired GPMP/TCA items; document 965 and 967 within current eligibility rules. | [MBS Online item 965](https://www9.health.gov.au/mbs/fullDisplay.cfm?q=965&qt=ItemID&type=item) |

Source pages accessed 19 December 2026. The previously unverified 2022 ACS reference was replaced with the current 2025 Australian guideline; six source links added. Original unrelated citations have not been independently checked.

## Validation and remaining work

- 64 targeted JSON field edits (including six new source references); unchanged P2 ID, original history, structured template, and examination.
- Structural/targeted assertions executed against exact source before and after changes. New source-level regression checks included for the high-priority safety wording. Full repository suite/build and actual P2 rendering must still be run.
- Outstanding: comprehensive medication reconciliation (individual dose, contraindication, interaction, pregnancy and PBS data); all other clinical detail, historical evidence figures and references; layout review and owner verification. The sheet and additions remain unreviewed by the owner. P1 is unchanged.
