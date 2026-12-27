# Complete Part 1 differential diagnosis and management tables

## Scope
Apply this change to Part 1 clinical presentation sheets. Cover every common, uncommon, rare and not-to-be-missed condition listed on each sheet. Preserve existing masquerade content, but do not add separate masquerade treatment entries. Part 5 condition articles remain outside this request.

## 1. Inventory and preserve content
- Build a per-sheet checklist of every differential, not-to-be-missed condition, existing Step 11 row and Step 12 treatment entry using the effective sheet, including any saved owner edits.
- Establish current coverage from actual condition matches rather than comparing raw row counts. Keep distinct clinical variants where their management differs.
- Preserve every existing diagnostic description, investigation, medication, dose, caution, monitoring requirement, evidence note, referral, special-population note and reference.
- Record unmatched or ambiguous condition names for explicit resolution; never attach treatment by loose keyword matching.

## 2. Add Step 12 columns to Step 11
Replace the two separate numbered sections with one Step 11: **Differential diagnoses, investigations and management**.

Retain the current five coloured diagnostic groups and use nine columns:
1. Condition
2. Cardinal features and distinguishing clues
3. Investigations and expected positive findings
4. Initial management, including non-drug measures
5. Medication
6. Adult dose, route, frequency and duration where applicable
7. Common side effects
8. Contraindications and cautions
9. Disposition and follow-up

- Join existing Step 12 treatments to their corresponding Step 11 conditions without losing multiple medication options.
- Retain monitoring, evidence, serious adverse effects, interactions and special-population advice as clearly labelled details associated with the condition or medicine.
- Keep key medication tables, dose-adjustment notes and medication footnotes within the merged section. Keep the separate drug-reference section and all its content.
- Preserve existing treatment-only conditions as clearly identified additional management rows; do not silently discard them.
- Remove obsolete “See Step 12” messages. Where a source does not support an entry, identify the specific information awaiting verification rather than inventing it.
- Use readable wrapped tables on desktop and labelled stacked rows on phones. Preserve all columns in print.

## 3. Complete management text for every covered condition
- Work through a tracked, chapter-by-chapter inventory, beginning with sheets with no management entries, then the previously requested gastrointestinal presentations.
- Write condition-specific clinical text into the stored sheet content, not just a display-only link or generic fallback.
- Include appropriate initial actions, non-drug care, medication options where indicated, monitoring, urgency, referral and follow-up.
- Explicitly explain when medication is not indicated, when assessment or investigation is required first, and when emergency transfer must not be delayed.
- Verify newly added or changed prescribing details against accessible current Australian authoritative sources. Record identifiable references; do not claim to have consulted inaccessible sources.
- Keep age, pregnancy, renal and hepatic distinctions where relevant. Never substitute adult dosing for paediatric advice.
- Preserve source provenance and review records. Clinical verification and clinician review remain separate from structural completeness.
- Report exact completed sheet IDs, condition counts, remaining gaps and unverifiable details. Do not report the whole volume complete while any coverage gaps remain.

## 4. Fix subsequent numbering and navigation
After the merge, renumber the existing following sections without combining or deleting their contents:
- Old 13 → 12: Procedures, home care, monitoring and self-care
- Old 14 → 13: Drug reference
- Old 15 → 14: Prevention and risk factors
- Old 16 → 15: Patient education
- Old 17 → 16: Follow-up and referral
- Old 18 → 17: Safety-netting
- Old 19 → 18: Key take-home points

Leave Steps 1–10, Domains, consultation checklists and references intact. Update section navigation, internal references and picture-slot associations so existing pictures remain attached to the same clinical section. Preserve stable presentation identifiers and URLs.

## 5. Verification
- Add tests for exact condition-to-treatment matching, multiple medication rows, missing treatment detection, preservation of treatment-only entries and exclusion of additional masquerade writing.
- Compare all original Step 11 and Step 12 clinical text against the merged output and verify no source section has disappeared.
- Test step labels, navigation targets and preservation of existing picture associations after renumbering.
- Check chest pain, asthma and representative older sheets on desktop and phone, including an owner-edited sheet and signed-out reading.
- Run relevant tests and review the latest build checks before committing. Do not publish automatically.

## Technical details
- The current `MasterSheet` renders `Step11Matrix` and the treatment table as separate sections. `Step11Matrix` currently has five columns and can display “See Step 12”.
- `deriveRedesign` currently derives treatment entries from `conditionMgmt`; chest pain and asthma can use authored redesign data. The merged adapter must preserve both paths and saved-owner-content precedence.
- Expand the clinical matrix without forcing its medication columns onto administrative or professional assessment matrices.
- Keep clinical JSON individually fetched and outside the server bundle. No runtime AI calls, patient-entry fields, new data-storage services or access-control changes.

## Other outstanding requests
History wording, missing picture controls, signs uploads and EBM/statistics incorporation remain tracked separately. This plan addresses the confirmed Part 1 Step 11/12 merge and complete condition-management coverage; it does not mark those other requests finished.
