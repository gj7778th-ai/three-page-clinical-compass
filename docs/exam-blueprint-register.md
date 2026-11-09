# GP Atlas Exam Studio — Official Assessment Blueprint Register
Last reviewed: 2026-11-09. This is a source-linked research register, NOT a claim of college endorsement.

## Critical rule
Do not generate or advertise college-standard examinations until the relevant current official blueprint is checked. Store version, date, jurisdiction, assessment level, timing, response type, scoring, official weights and source URL. Unknown specialty percentages MUST be null/unspecified. Any proposed educational distribution must be labelled GP Atlas suggested, never official.

| College/exam | Verified current format | Published weights | Primary official source |
|---|---|---|---|
| RCGP MRCGP AKT | 160 questions, 160 minutes (from Oct 2025) | 80% clinical, 10% evidence/data, 10% organisation/management | https://www.rcgp.org.uk/training-exams/mrcgp-exams-overview/ |
| RCGP AKT clinical specialties | broader: cardiovascular, endocrine/metabolic, GI/nutrition, paediatrics, psychiatry, female reproductive, respiratory; moderate: dermatology, ENT, MSK, neurology, ophthalmology, renal, male reproductive; focused: haematology, immunology/allergy, infectious diseases, therapeutics | Exact specialty percentages not publicly specified in this blueprint | https://www.rcgp.org.uk/getContentAsset/3f526ff6-69ba-4a2e-8996-53ba832d1ed4/dfc3d011-8f63-43f6-9ed8-4b444333a1d0/AKT-blueprint.pdf |
| RACGP FRACGP CCE | 9 cases: 4 case discussions and 5 clinical encounters, 15 min plus 5 min reading each | Specialty percentages not verified | https://www.racgp.org.au/education/fracgp-exams/fellowship-exams/clinical-competency-exam |
| RACGP KFP | Updated 70 multiple-selection questions | Specialty percentages not verified | https://www1.racgp.org.au/newsgp/racgp/results-out-for-first-racgp-exams-of-2026 |
| ACRRM FACRRM | MCQ, StAMPS, CBD, miniCEX, MSF and other work-based assessments; 8 rural generalist domains | Specialty percentages not verified | https://curriculum.acrrm.org.au/fellowship-assessment/introduction |
| RNZCGP FRNZCGP | GPEP written multiple-choice assessments, clinical OSCE and Fellowship visit | Specialty percentages not verified | https://www.rnzcgp.org.nz/documents/63/Assessment_Management_in_GPEP_POLICY_Final_2025.pdf |
| GMC PLAB 1 | 180 SBA in 3 hours; UK FY2 level, MLA content map | Specialty percentages not verified | https://www.gmc-uk.org/registration-and-licensing/join-our-registers/plab/a-guide-to-the-plab-test |
| GMC PLAB 2 | 16 eight-minute clinical scenarios | Specialty percentages not verified | https://www.gmc-uk.org/registration-and-licensing/join-our-registers/plab/a-guide-to-the-plab-test |
| AMC CAT MCQ | 150 five-option SBA, 3.5 hours | Adult medicine 30%, adult surgery 20%, women's health 12.5%, child health 12.5%, mental health 12.5%, population health 12.5% | https://www.amc.org.au/wp-content/uploads/2025/09/2025-09-09-MCQ-Specifications-V8.pdf |
| AMC clinical | 16 assessed stations, 4 rest, 2 min reading plus 8 min assessment | Specialty percentages not verified | https://www.amc.org.au/pathways/standard-pathway/amc-assessments/clinical-examination/ |

## Next research before generation
1. Retrieve and version RACGP AKT and KFP official current format, exam reports and topic-domain mappings; do not assume KFP free text.
2. Verify ACRRM MCQ/StAMPS numbers, station timing, scoring and rural/remote competency domains from current handbooks and public reports.
3. Verify RCGP SCA current structure, marking and specialty distribution; distinguish SCA from legacy CSA.
4. Verify RNZCGP 2026 written/OSCE structure and domains from official GPEP guidance.
5. Verify AMC MCQ clinician-task matrix, and AMC clinical station rubrics, against current specifications.
6. Verify GMC MLA content map version and PLAB domain reporting; use UK guidance for UK exams and Australian/NZ guidance for those jurisdictions.
7. Build a versioned machine-readable blueprint and validators. Every generated item must link to a complete clinical source, checked answer, rationale, curriculum tags, difficulty, patient group and reviewed references.


## Verified updates (9 November 2026)
- **RCGP AKT**: RCGP confirms that from October 2025 the paper is 160 single-best-answer questions in 2h 40m, distributed 80% clinical, 10% evidence-based practice, 10% primary care organisation and management. Source: https://www.rcgp.org.uk/mrcgp-exams/applied-knowledge-test/akt-introduction
- **RACGP KFP**: RACGP states that since 2025.2 the KFP consists of **70 independent scenarios**, each with a multiple-selection question answered on a paper bubble sheet. The questions assess clinical reasoning and key decisions, not handwritten short answers. Source: https://www1.racgp.org.au/CMSPages/Newsletters/GetEmailBrowserContent.ashx?hash=1404da5f648ceaab6ef076f4c050a808a9d19b5cb8207ff7735a299270ffc38f&issueGuid=29049036-bce9-402c-9459-bb8f2888ef4d
- **RACGP AKT 2026.1 public report**: Examples demonstrate multi-step clinical reasoning and ethics/professionalism, so avoid pure recall and generic stem formats. Source: https://www.racgp.org.au/FSDEDEV/media/documents/Education/Registrars/Fellowship%20Pathways/Exams/AKT-2026-1-Public-Exam-Report.pdf
- **ACRRM CGT StAMPS**: ACRRM curriculum describes **eight scenarios, three questions each**, with scoring in rural/remote management (three per scenario), problem definition/structured approach, communication/professionalism and flexibility to changing context. Total 48 ratings, each 0–7, maximum 336; standard setting may change by sitting. Source: https://curriculum.acrrm.org.au/fellowship-assessment/assessment-modalities
- **ACRRM curriculum**: Eight rural practice domains, including primary care, secondary care, emergencies, population health, culturally safe care, professional/ethical care and geographical/professional isolation. These are **competency domains, not eight equal percentage allocations**. Source: https://www.acrrm.org.au/docs/default-source/default-document-library/handbook-for-fellowship-assessment-2024.pdf
- **ACRRM latest reports**: Refer to current public assessment reports for tested topics and examiner feedback, without inferring exact percentages from reported examples. Source: https://www.acrrm.org.au/resources/assessment/public-assessment-reports

### Validation gate for exam generator
- Block generation for an exam type until its official current blueprint is recorded with a source URL and review date.
- Keep `officialWeights` separate from `suggestedPracticeWeights`; missing official specialty weights must remain `null`.
- RACGP KFP requires multiple-selection scoring, not a legacy free-text answer box.
- ACRRM StAMPS needs three sequential questions per scenario and a multidimensional examiner rubric, not a standard OSCE checklist.
- Maintain source-backed clinical answer keys and clinical review status for every question.
