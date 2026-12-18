# Part 1 medicine and reference review queue — 19 December 2026

**Status: automated screening plus targeted AI source comparison, not clinician approval.** No clinical JSON, released app, saved overrides, or source review labels were changed. This is a private development-review queue rather than a public prescribing resource. Flags are prompts for a clinician, not a finding of error unless the individual comparison below explicitly identifies the discrepancy.

## Scope and reproducibility

Main snapshot: `c77f291480de275418389845859fc41990f8a47e`. The source manifest contains 2,377 packaged presentation entries. The pilot retrieved the 30 current manifest-selected cardiology presentations P1–P30 (catalogue IDs 26–55), preserving and verifying the manifest hash for every source file. The sample is not a representative estimate of the entire atlas; it is intentionally a high-risk chapter pilot. The local sample fixture supplied only those 30 manifest entries, so its machine-readable report has `manifestPresentations: 30`. Full-repository mode reads all current manifest entries and avoids double-counting shadowed legacy cardio files. Private owner overlays are not accessible through the source manifest and need separate review.

Review tool: `scripts/audit-presentation-medicine-safety.py`. Standard Python, no dependency installation, no runtime AI, no writes to clinical files. It screens structured source fields for:
- Dose notation that can lead to numerical misreading (unit abbreviations and decimal formatting).
- Selected high-alert medicine names with empty or non-specific dose, contraindication, interaction, or monitoring fields, plus missing dose/caution in master-treatment rows.
- As-needed directions without an explicit limit marker in the structured drug dose field.
- Missing, undated, apparently future-dated, potentially outdated or unlinked bibliography entries; known Australian Heart Foundation host typo.
- Source-to-manifest identifier and hash integrity. A mismatch prevents that source being counted as screened.

The checks are deliberately conservative. APINCHS-inspired example medicine names are not a complete formulary; some context-specific doses may appropriately be deferred to a specialist or protocol. A bibliography need not have a public URL (e.g. subscription references). An older citation is not necessarily obsolete. Presence of a field, a marker such as “maximum”, or a URL is **not** verification of the clinical substance. The scanner does not infer what an appropriate dose actually is; nor does it review legal compliance, private overrides, static HTML, hidden conditions or dose/interaction details occurring only in free-text fields beyond `conditionMgmt[].medicines`. Medication name detection is not a drug interaction engine.

## Actual pilot result

| Measure | Count |
|---|---:|
| Packaged sample sources requested | 30 |
| Hash-matched and screened | 30 |
| Source-integrity failures | 0 |
| Sheets with any screening flag | 30 |
| Sheets with high-priority flags | 6 |
| Flag occurrences (not unique clinical errors) | 114 |
| Clinician-approved sheets | 0 |

- 5 references use the wrong Heart Foundation host: P1, P14, P16, P18, P19. Each URL needs checking against its actual guideline or patient resource before replacement; changing just the hostname would not prove that a deep URL exists.
- P1 has one unit-abbreviation flag in `conditionMgmt[0].medicines` (heparin notation).
- P29 has one trailing-zero dose notation flag in `conditionMgmt[2].medicines`.
- 46 reference entries lack an explicit publication/revision year, 42 reference entries warrant currency review and 19 sheets have no linked bibliography entry.
- The detailed register in `presentation-medicine-safety-sample-20261219.json` includes the stable display number, catalogue ID, exact source path, SHA-256, preserved provenance and field paths for review. It is a sample register, not a full-atlas claim.

## P1 (catalogue 26) — targeted comparison with current ACS guidance

Source `src/data/pres/0026.json` from the main snapshot above. This supplements the existing 18 Dec chest-pain pilot; it does not replace or rewrite the sheet. Good safety features already present include immediate transfer for suspected ACS, not waiting for clinic blood collection, and acknowledging that the initial ECG may be normal. Preserve these during the next individual clinical correction.

| Priority | Exact source field(s) | Finding and required review |
|---|---|---|
| High | `positiveFindings.bloods[0].suggests`; `investigations[1].positive` | The positive finding equates dynamic troponin elevation with infarction; the adjacent investigation row is more nuanced. Acute myocardial injury is not necessarily MI: correlate the biomarker rise/fall with evidence of ischaemia and consider non-ischaemic causes. Align both fields to the 2025 guideline's biomarker discussion [1]. |
| High | `positiveFindings.ecg[0].pattern` and `.suggests`; compare `investigations[0].positive` | The ECG table still teaches a simplified limb/precordial ST-elevation threshold, whereas the investigation row acknowledges lead-, age- and sex-specific criteria and additional occlusion patterns. Align the teaching figure and all repeated wording to the detailed 2025 criteria and ACOMI patterns, including review of Figure 4, rather than treating the simplified threshold as universal [1]. |
| High | `conditionMgmt[0].medicines`; `redesign.treatment[0].rows[1:3]`; `conditionMgmt[1].medicines`; `redesign.treatment[1].rows[1:3]`; `drugs[2:4]` | Drug choice and P2Y12 loading timing are not a universal GP instruction. The 2025 guidance distinguishes fibrinolysis, primary PCI and NSTEACS invasive strategy; selected NSTEACS patients can defer loading until angiography. The master STEMI row refers to reperfusion protocol but other repeated rows lack equivalent context. Reconcile every reader-facing version and refer timing/selection to the treating reperfusion service. Do not delay transfer [2]. |
| High | `conditionMgmt[0].medicines`; `redesign.treatment[0].rows[5]`; `redesign.medNotes[0]` | The general STEMI enoxaparin IV bolus example lacks the important fibrinolysis/older-person restriction: the 2025 guideline specifies omission of the IV bolus in people over 75 receiving fibrinolysis and enoxaparin, and distinguishes primary PCI anticoagulation. The generic bolus is not a stand-alone office regimen. Require explicit treatment-setting, age and renal-function qualifications and locally validated prescribing before release [2]. |
| High | `riskTool.actions`, especially low-risk band; compare `pathway[1:3]` | The HEART table gives fixed risk percentages and suggests early discharge/outpatient testing without making the testing setting and serial-troponin pathway explicit in that row. The 2025 guideline recommends validated decision pathways, not using a score to discharge a GP patient with ongoing suspicion of ACS. State that the table is educational, used in an appropriate definitive-assessment pathway, with transfer regardless of an apparently low score if ACS remains suspected; verify or remove fixed percentages [1]. |
| High | `references[0]`, `references[6]` | The old Australian ACS guideline is labelled 2022 and the current guideline URL uses `heartfoundation.au`. The 2025 publication explicitly supersedes the 2016 guideline. Verify the cited title/year, cite the current guideline at the official URL [3], and retain historical references only if identified as such. |
| Review | `triage.abcde[1].detail`; compare `pathway[1]` | ABCDE gives a target saturation range and the pathway says oxygen is not routine at saturation ≥90%. Ensure the displayed instructions distinguish when oxygen is indicated from target saturation in people receiving it, including risk of hypercapnic respiratory failure. The guideline advises against routine oxygen in non-hypoxaemic ACS [1]. |
| Review | `positiveFindings.exam`, `positiveFindings.imaging` | Several numerical diagnostic accuracy fields have no individual source/context in these rows; retain the existing display safeguard (test-specific sourced values only). A sheet-level bibliography does not establish the applicability of these numbers. These numerical claims were not individually verified in this comparison. |

Field qualifications above are for the next supervised correction, not approval of other material (e.g. pericarditis, paediatric analgesia, ACS discharge regimens, interaction tables, PBS criteria). No subscription-only AMH/Therapeutic Guidelines material was accessed or claimed verified. Independent clinical review, reader rendering, and regression tests remain necessary before merging any clinical change.

## Sources checked (19 December 2026)

1. National Heart Foundation of Australia and CSANZ, *Australian clinical guideline for diagnosing and managing acute coronary syndromes 2025*, Assessment and diagnosis (ECG, biomarkers, risk pathways, primary care, and oxygen): https://www.heartfoundation.org.au/for-professionals/acs-guideline?tab=2
2. Same guideline, Hospital care and reperfusion (antiplatelet and anticoagulant therapy): https://www.heartfoundation.org.au/for-professionals/acs-guideline?tab=3
3. Same guideline, Overview and purpose: https://www.heartfoundation.org.au/for-professionals/acs-guideline
4. Australian Commission on Safety and Quality in Health Care, High risk medicines and systems (APINCHS framework): https://www.safetyandquality.gov.au/clinical-topics/medicines-safety-and-quality/high-risk-medicines-and-systems
5. Australian Commission on Safety and Quality in Health Care, *Recommendations for safe use of medicines terminology* (2024, principles 3–4 and 11): https://www.safetyandquality.gov.au/sites/default/files/resources/attachments/recommendations-for-safe-use-of-medicines-terminology.pdf

## Run and review

From the repository root, confirm the manifest corresponds to the current source checkout; the scan rejects any selected source whose manifest hash does not match.

```sh
# Standalone regression tests (no external libraries)
python -m unittest discover -s scripts -p test_presentation_medicine_safety.py

# Selected pilot IDs, not P display numbers
python scripts/audit-presentation-medicine-safety.py --as-of 2026-12-19 --ids 26 27 28 --output /tmp/gp-atlas-safety-pilot.json

# Full current manifest (output must not already exist)
python scripts/audit-presentation-medicine-safety.py --as-of 2026-12-19 --output /tmp/gp-atlas-safety-all.json
```

Do not equate this generated register with a clinical review. Review flagged source fields, compare with specific authoritative sources, record proposed before/after changes, have a clinician confirm and make individual corrections through the existing validated workflow, and rerun the tool after the manifest has been rebuilt. The audit deliberately does not auto-correct medicine text, approve publication, or mark a sheet reviewed.
