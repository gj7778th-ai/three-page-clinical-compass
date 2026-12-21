# Presentations, chapters and Exam Studio — 21 December 2026

## Scope
Presentations first; retain the committed diet/exercise chapter; relocate functional-medicine pictures; finish Exam Studio and stop. Later owner requests added more CCFP cases, a full presentation completeness/numbering audit, and chapter/article/picture Hide controls. No publication, AI model calls, new media, Procedures or Conditions changes.

## Presentations
- All 2,377 packaged records audited. 43 legacy records have `n` instead of `number`; the loader now assigns canonical identity from the opened catalogue record before classification. Saved bodies cannot override that identity. No source JSON was rewritten.
- Zero wrong stored catalogue identifiers; zero duplicate display P numbers. Display numbers are intentionally separate from catalogue IDs:

| Catalogue URL | Existing display number | Topic |
|---|---|---|
| `/p/1412` | P831 | Motor vehicle accident report |
| `/p/1420` | P839 | Workplace adjustments report |
| `/p/1424` | P843 | Aged-care/home-care assessment report |
| `/p/62` | P56 | Asthma |
| `/p/26` | P1 | Chest pain |

- 164 mixed sheets retain the three-part layout, including safeguarding physical and mental state examination. Preservation checks compare every previously rendered statement with the new reader.
- Red/Green action references are initially collapsed, empty categories are omitted, and clinicians choose which applies; no patient data fields or automatic triage are introduced. Existing emergency actions remain visible in Step 1B.
- Amber wording moves to Step 18 (clinical) or the existing final safety-netting section (mixed). A neutral heading leaves unconditional follow-up and each item's timing intact.
- 60 empty pathway fields now have display pathways assembled from their own existing material: 19 from actions/follow-up and 41 from question/answer assessment branches. Branches are explicitly not a validated decision rule. This is source-preserving assembly, not newly written clinical management.
- Catalogue 1204's absent consultation goals are recovered from its existing subtitle, without rewriting the source.
- Detailed audit: `presentation-layout-completeness-20261221.json`. 21 source records have no examination rows; 18 of those also have no investigation rows. Many are counselling, genetics, palliative or safeguarding topics, so empty fields are not automatically clinical defects. Applicability and any need for new clinical content remain for clinician/source review; findings and tests were not invented.

## Diet/exercise and functional medicine
- The committed diet/exercise chapter is unchanged: 179 headings and 141 images, including all 140 mapped PDF pictures and the original food plate. No abridgement, media generation or rebuild that could erase later supplements.
- The 47-picture Functional Medicine and Nutrition group now attaches to `/guide/functional-integrative-medicine`, rather than the diet guide or general atlas home. Original picture files, IDs, captions and replacement/edit tools remain unchanged. Cannabis's existing title-based chapter selection remains available.
- Conceptual functional-medicine root/branch, gut–brain and related pictures no longer attach automatically to presentation examination/investigation pages. Link metadata remains intact; source assets were not deleted.

## Exams and CCFP
- Candidate Instructions, Materials and Examiner Instructions tabs share a candidate-safe reader. Patient health summary and authorised role-player material remain available. Examiner/role-player disclosures remain concealed until submission or explicit examiner mode.
- Prompts cascade: only 1 is offered initially, opening 1 offers 2, opening 2 offers 3. Closing an earlier tier hides later tiers. Case/task changes reset the ladder. Where older source cases contain more than three cues, the remaining words are retained in tier 3. Existing task criteria/scoring and college-specific timings are unchanged.
- The main CCFP bank now combines both existing 400-item banks, preserving all unique IDs, scenarios and answer sets. Legacy `/exam-studio/ccfp` and `/exam-studio/soo-samp` links redirect into the main CCFP bank.
- Added 100 source-based cases: 25 CCE-derived and 25 OSCE-derived SOO-style consultations, plus 50 KFP-derived SAMP-style cases. These copy authored scenarios, options, answer limits and keys; they are educational adaptations, not complete calibrated CFPC stations or independently Canadian-verified clinical guidance.
- Combined bank: 900 unique items, 450 SOO and 450 SAMP. No existing bank was overwritten. The additional builder defaults to dry-run, supports `--check`, and refuses replacing a different existing output.
- KFP-00026 and KFP-00154 were withheld because source answer text does not match retained keys. No key was guessed or silently changed.
- `stationEvaluator` provides an inactive provider-independent extension contract. AI remains disabled; no gateway or paid job is enabled.

## Hide and Show
- Existing owner-only chapter listing and article/page Hide/Show remain available. Chapter hiding affects the listing, not every child's direct URL; individual pages can be hidden separately. Editing access and saved bodies remain intact.
- Pictures now explicitly offer Hide/Show, including uploaded section pictures and gallery replacements. Existing rows update visibility only, retaining stored object paths and captions. Hidden section pictures remain visible to the owner for restoration, not readers. Caption edits also retain replacement files. Replacement removal is a separate control.
- No actual user content was hidden during browser verification; persistence behaviour is tested with isolated mocked rows. No roles, policies or access settings were changed.

## Verification
- Build checks clean after source changes.
- All clinical/mixed preservation checks passed; focus tests passed for canonical identity, source-derived pathways, Amber placement, current permitted device-brand naming, prompt sequencing, candidate/examiner concealment, CCFP source preservation/deduplication, picture placement and Hide/Show.
- Desktop 1280×1800 and phone 390×844: catalogue 1412/1420/1424, safeguarding 1219/1676, driving medical 2589, chest pain and asthma; diet chapter; functional picture gallery; CCE, OSCE, StAMPS, CBD, SOO and SAMP main-bank practice. No tested page had horizontal overflow or JavaScript page errors.
- Verified main-bank legacy redirects, the newly completed pathway at `/p/837`, and owner chapter/article/picture controls.
- Independent code review found one issue: the initial Amber label implied worsening was required for all advice. Corrected to a neutral safety-netting/review heading in both readers.
- Final full-suite and mock-paper results are recorded below after their checks finish. Clinical reference validation of all retained material was not claimed.

## Original-byte checks
Compared against the request's initial commit `b7987478`:
- Diet/exercise HTML unchanged: SHA-256 `5605abc367d24fe50ea112ce14935144846338891278a32cc039b67b3401723a`.
- Primary CCFP bank unchanged: SHA-256 `e9159325c317e524e03c727601bb38a0305831032fb0b56fbc85984afd908ca8`.
- Supplemental SOO/SAMP bank unchanged: SHA-256 `3c33a616df0c17186f3f41d2ef9bfe40c73154405fdda16f435f9a7b7de3301d`.
- Uploaded picture manifest unchanged: SHA-256 `8934f4ad2112ea1a7f4df068fc357dbb365cc4a9f91477940502f0bd5739518b`.
