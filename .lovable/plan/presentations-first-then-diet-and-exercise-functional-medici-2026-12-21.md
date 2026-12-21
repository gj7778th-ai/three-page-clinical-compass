# Presentations first, then diet and exercise, functional medicine pictures, and exams

## Scope and order
Complete only these tasks, in this order, and stop after the exam work. Preserve existing content, sheet numbers, links, owner edits, permissions, subscriptions and exam progress. Do not publish automatically, generate new pictures, expand Conditions or Procedures, or start unrelated work. Use local transformations and existing material; do not enable paid AI calls. Leave a future AI adapter provision without activating it.

## 1. Fix presentations
- Resolve the canonical catalogue identifier from the sheet being opened before classification or banner rendering. The current loader does not fill `number`; 43 packaged records use `n` instead. Fix centrally without rewriting those clinical JSON files or changing established display P numbers.
- Check both packaged and owner-edited content paths so a saved edit cannot reintroduce the missing identifier. Verify catalogue 1412, 1420 and 1424 open in their designated mixed groups with the correct mapped display numbers, never `Pundefined`.
- Finish the remaining mixed-sheet coverage check using the existing group list and each sheet's own history, examination, duties, actions and follow-up. Keep pure non-clinical and ethical material on its appropriate format; keep safeguarding physical and mental state assessment visible.
- In Step 1A show applicable Red and Green action sections as collapsible references, initially closed. Do not infer applicability from patient answers or add patient data fields. Hide categories with no authored content; the clinician opens the relevant section.
- Move existing Amber advice into Step 18 safety-netting on clinical sheets, preserving its words. On mixed sheets put it in their existing final safety-netting section rather than inventing a Step 18. Moving Amber must not remove urgent action from an authored emergency pathway or classify every non-Red case as routine care.
- Check arrows, section alignment, banners, tables and navigation on desktop and phone widths; retain crimson positive findings and “Additional questions” labels.

## 2. Diet and exercise chapter
The working copy includes `lifestyle-diet-exercise.html` with 179 headings and 141 images; its history contains the lifestyle chapter revisions.
- Inspect the latest relevant committed changes and the chapter's source/generation path. Compare available local history with the revision the user identifies; if a newer GitHub revision is absent from this snapshot, obtain a read-only source snapshot through the supported project tools, or report exactly what is unavailable. Do not run Git pull or overwrite repository metadata.
- Inventory headings, tables, captions and pictures before editing. Preserve the full committed chapter and its original illustrations; do not replace it with a summary.
- Verify the committed revision is served by the chapter, and repair concrete display or integration defects found on desktop and phone. Edit the authoritative source and regenerate only if the chapter has a builder.
- Integrate an additional upload if supplied, without duplicates or loss of existing material. The already committed chapter means this phase does not need to wait for an upload. Check any changed clinical advice against identifiable appropriate references; do not invent doses or citations.

## 3. Functional medicine pictures
The current mapping assigns the 47-picture Functional Medicine and Nutrition group to the diet/exercise guide and the general atlas home; the separate functional-integrative-medicine guide currently contains no inline images.
- Inventory the actual group and all display paths, including owner overrides, before moving anything. Distinguish therapeutic diet/exercise illustrations from functional-medicine tree, root/branch, gut–brain and related plates.
- Attach functional-medicine plates to the Functional and Integrative Medicine chapter. Remove their incorrect automatic placement from diet/exercise, physical examination, radiology/pathology and general chapter galleries wherever found, without deleting assets or unrelated clinical pictures.
- Preserve titles, captions, image identifiers and owner edit/replace/hide controls. Do not generate or duplicate media. Verify the destination and each changed former location on screen.

## 4. Exam chapter, then stop
- Provide clearly labelled Candidate Instructions, Materials and Examiner Instructions tabs across CCE, OSCE, CBD, StAMPS, SOO and SAMP practice where applicable. Include case information in the candidate-facing view; retain separate patient/role-player information where authored.
- Keep marking keys, examiner narratives, hidden diagnoses and role-player disclosures concealed until submission or explicit examiner mode. Apply the same boundary to practice and mock readers without combining their distinct submission flows.
- Replace simultaneous three-prompt lists with a cascading ladder per case/task: only Prompt 1 is initially offered; opening it makes Prompt 2 available; opening Prompt 2 makes Prompt 3 available. Reset appropriately on case/task changes and prevent later prompts being accessed out of order.
- Use existing authored prompts first. Organisational fallback prompts must introduce no new clinical facts or answers. Connect missing-checklist cues to existing task criteria without presenting keyword matching as validated college scoring; preserve answer keys, rubric weights and critical safety gates.
- Verify current college/council sources before changing format labels or timing. CCE and CSA may share practice UI, but must not be described as identical official examinations without verification; preserve exam-specific instructions and timing.
- Move CCFP SOO/SAMP adaptations into the main CCFP bank flow rather than requiring a separate top-level practice destination. Preserve their existing identifiers, source adaptations and scoring. Keep old links working, and avoid duplicated items or accidental changes to other exam banks.
- Retain a disabled, provider-independent evaluation interface for possible future AI. Do not install or call an AI service, add paid jobs or enable AI now.

## Technical implementation boundaries
- Presentation identity: `src/lib/presentations.ts`, effective sheet handling in `src/routes/p.$num.tsx`, and classification/banner consumers as needed. Resolve catalogue identifiers first; use the established mapping for visible P numbers.
- Presentation actions: `MasterSheet.tsx` and `MixedSheet.tsx`, sharing a small action disclosure helper only if useful.
- Chapter pictures: the existing plate mapping, gallery readers and authoritative chapter sources; preserve CDN pointers and owner override semantics.
- Exams: `StationCaseTabs.tsx`, station/CBD/CCFP players, corresponding mock readers, and the existing main-bank loading/filtering path. Make targeted field adaptations, not a wholesale station rewrite.
- Add or update focused regression tests for identifier resolution, mixed selection, Amber relocation, prompt gating, examiner concealment and CCFP membership/deduplication.

## Completion checks and report
- Run focused tests with at most two workers and inspect the current build result after final edits; fix errors introduced by this work and distinguish unrelated older failures.
- Test catalogue 1412, 1420 and 1424, chest pain, asthma, domestic violence and another mixed sheet on desktop and phone. Confirm numbers, headings, content preservation, action disclosure and safety-netting placement.
- Check diet/exercise and functional medicine chapter text, images, captions and navigation at both widths.
- Exercise all affected exam players, cascading prompts and candidate/examiner boundaries, plus CCFP main-bank selection and legacy links.
- Keep a concise audit with actual changed IDs, preserved counts, tests, verified references and any unresolved gaps. Update roadmap and relevant durable rules in build mode, then commit completed work into project history.
- Stop after exams. Report only verified results and anything awaiting an unavailable revision, upload or authoritative source. Nothing is published without explicit approval.
