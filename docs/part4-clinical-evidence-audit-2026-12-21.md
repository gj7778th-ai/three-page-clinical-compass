# Part 4 — high-risk clinical evidence and consolidation audit, 21 December 2026

## Scope
Nine canonical sheets underwent targeted evidence cross-checking, not comprehensive specialist peer review. Six overlapping FPM source sheets were consolidated into the corresponding canonical chapter (their original versions remain in Git history; their distinct illustrations, where present, remain in the source record). The catalogue also explicitly groups additional title/technique overlaps; different age-specific, device-specific and anatomical techniques remain distinguishable. No clinical release approval is asserted.

| Canonical sheet | Main correction | Source basis |
|---|---|---|
| DET 015 chest drain | Removed universal 34–36 F, nipple landmark and blind adhesion sweeping; indication-specific drain/technique, imaging, clamping and monitoring | NSW ACI adult pleural drains; BTS pleural procedures 2023 |
| DET 016 tension pneumothorax | Removed obsolete conflicting rib instruction and improvised glove-valve method; adult protocol-defined site and trained definitive drainage | Queensland PCCM 12th ed.; ANZCOR traumatic arrest; NSW ACI |
| DET 023 blood administration | Removed fixed flow/CVP titration and arbitrary warming trigger; approved filter, bedside checks, 15-minute per-pack monitoring, expiry/time limit and TACO precautions | Lifeblood administration/monitoring and ANZSBT/ACN administration guideline |
| DET 030 transfusion reaction | No flushing implicated line; stop and do not restart serious reactions; distinguish TACO/TRALI and medical review criteria | Lifeblood adverse event guidance and ANZSBT |
| DET 031 major haemorrhage | Current NBA definition, early warming and lab monitoring, ratio equivalents and local emergency RBC allocation | NBA critical bleeding guideline v2.0 (4 September 2025); Lifeblood emergency group O use |
| Procedure 005 IO | Distinguish child shock timing, adult IV-first approach and newborn UVC/IO; retain device and monitoring safeguards | RCH Intraosseous Access; ANZCOR 11.5 and 13.7 |
| Procedure 008 newborn resuscitation | Replaced unrelated kangaroo-care checklist; oxygen during compressions, role of UVC and access without delaying ventilation; linked dedicated UVC chapter | ANZCOR 13.3, 13.4, 13.6 and 13.7 |
| Procedure 009 UVC | Clarified emergency low UVC exception to central tip imaging; emergency access versus ongoing central infusions; specific checklist | ANZCOR 13.7 and Safer Care Victoria, with explicit older guideline caveat |
| Procedure 224 LAST | Corrected lipid checklist, weight-stratified regimen and observation; removed universal local anaesthetic upper doses and routine hyperventilation | ANZCA Essential Medication List 2026 and ASRA 2020 LAST checklist |

Three existing text-labelled transfusion diagrams (set8-1, set8-4, set8-5) corrected to align with written instructions. Two historical externally hosted chest illustrations retained with prominent unverified notice; the actual external images were not independently accessible or verified. Do not treat their anatomy/device drawings as operative instructions. Other images and unreviewed procedures require separate validation.

## Catalogue
The 382 active index records and 16 aliases are retained; 299 canonical topics (previously 308). The additional explicitly consolidated sources include paediatric IV and IO access, wound closure/suturing, skin biopsies, scar subcision, polynucleotides and haemorrhoid overview; source codes and alternate material remain searchable and accessible. All 700 archive IDs remain accounted for; linked archive records remain 397, grouped into 441 topics (previously 444) after consolidation. Fourteen earlier PR titles mapped into existing topics to avoid a second standalone listing. Dedicated neonatal UVC and LAST are placed in appropriate emergency subchapters. Related distinct procedures remain separate. Original source material no longer competes with primary text at the start of the chapter.

## Review and deployment
The changes are intentionally submitted as an evidence-corrected draft for clinical governance review. The next audit batches should cover blood component selection/doses (DET 029), advanced airway, ocular surgical emergencies, anaesthetic dose tables and every illustration. GitHub source changes do not themselves prove private storage publication or Lovable live deployment. Verify clinical sign-off, the generated private payload, exact image appearance, application regression/build and live data synchronisation before release.
