# Chest pain sheet only

## Scope
Update only the existing chest pain presentation, catalogue ID 26, at `/p/26`. Preserve its established display number and links. Do not change other presentations, procedures, conditions, the logo, subscriptions, accounts or access permissions. Keep all other sheets on their existing presentation layout.

## 1. Establish the complete preservation checklist
Read the entire uploaded **I have chest pain – GP Reference** and the **Presentation critique and improvement suggestions**. Compare the reference with both existing chest pain source files and the effective page, including any owner-saved content that could override packaged changes.

Inventory every heading, subsection, table, medication entry, reference and illustration before editing. Preserve the original sequence, including:
- Objectives and orientation; Step 1A stable assessment and Step 1B unstable assessment with emergency escalation.
- Step 2A history and discriminating questions; Step 2B background histories and every subsection.
- Steps 3–4 focused examination and positive signs with their original accuracy information.
- Steps 5–10 investigations, pathology, imaging, electrocardiogram, HEART score and decision pathway.
- Steps 11–14 complete differentials, patient-group variants, condition management, treatment extras, special populations and drug reference.
- Steps 15–18 prevention, education, follow-up/referral and safety-netting.
- GP Domains, consultation checklist, take-home points and complete references.

Retain any original numbering gaps rather than silently renumbering sections. Do not replace detailed clinical content with summaries or links.

## 2. Rewrite history presentation, retaining clinical meaning
Start with an open invitation, followed by chronology and chest-pain-specific clarification. Organise under meaningful headings, not visible SOCRATES/PQRST letters.

For each relevant question show:
- The question to ask.
- Findings or response patterns and diagnoses they suggest.
- What absence of the feature does not exclude.
- Alternative explanations and focused follow-up prompts where appropriate.

Remove the displayed “If yes” wording, not its diagnostic explanation. Deduplicate questions only after preserving all their distinct clinical implications. Retain Step 2B, including medication safety, allergies, family, social, occupational and patient-perspective content. Add no answer fields, patient forms or stored observations.

## 3. Improve examination presentation
Use clear, bulleted entries for examination technique, positive findings, diagnostic significance, urgent implications and limitations. Preserve every existing positive sign and accuracy-table entry. Show accuracy columns only where sourced data exist; do not invent numbers or substitute empty columns.

## 4. Apply the compact GP Atlas layout to chest pain only
Keep the existing medical-reference identity and numbered sequence.
- One compact title and clinical orientation.
- Wide stable/unstable panels with critical emergency information visible immediately.
- One compact sticky section navigation with current-section indication, clear chapter return and previous/next links.
- Wide, lower-height sections; full-width step headings; readable dark text and real bullet lists.
- Restrained navy/green clinical emphasis; red reserved for emergencies and dangerous adverse effects or interactions; no yellow.
- Expandable detail without concealing initial emergency actions.
- Tables readable on desktop; stacked labelled entries or contained scrolling on phones, without squeezing content into narrow columns.
- Hide wholly empty columns and empty learner picture spaces. Preserve authorised owner/editor editing, picture tools and review controls.

## 5. Preserve and highlight treatment detail
Retain every medicine, indication, dose, route, frequency, duration, contraindication, adverse effect, interaction, monitoring instruction and special-population precaution supplied in the original. Make doses prominent and dangerous interactions clearly distinguishable.

Do not silently alter clinical recommendations during formatting. Check any added or substantively changed clinical explanation against three credible independent sources, prioritising current Australian guidance. Record source dates and unresolved discrepancies; never claim access to paywalled references that were not consulted. Preserve original medication names while avoiding newly introduced brand names.

Append any “Other similar clinical presentations” material only after the complete original reference, without replacing or interleaving its sections.

## Technical approach
Use a chest-pain-only renderer or explicitly opt-in layout branch within the existing presentation route. Continue loading individual clinical data through the established HTTP sheet mechanism; do not import large clinical JSON into the server bundle. Resolve the relationship between the two existing chest pain source files before editing either, avoiding unrelated duplication. Preserve the existing owner-override mechanism and permissions; do not overwrite saved owner content without checking it.

## Verification and delivery
- Compare the final page against the complete preservation checklist, including every table and medication entry.
- Verify the revised history, examination, bullet lists, absence of empty columns and absence of patient data-entry controls.
- Exercise navigation and expand/collapse in the running browser at desktop and phone sizes; verify no page-wide clipping and no learner editing tools.
- Check any clinical or rendering rules with targeted tests and run existing relevant tests with capped workers.
- Read current preview errors and fix confirmed errors; require a fresh successful typecheck/build result after the final changes.
- Verify at least one unchanged presentation still uses its original layout.
- Save the changes with an explicit git commit. Do not publish automatically.
- Provide the direct chest pain preview link and report exact preserved-section counts, test outcomes, any unresolved reference issues and any permission checks that could not be exercised.
