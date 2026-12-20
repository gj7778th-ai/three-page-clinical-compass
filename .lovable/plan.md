# Asthma P56 refinements

## Scope
Apply the requested asthma presentation and GP Aids changes only. Preserve P56, catalogue ID 62, all numbered clinical steps, original clinical content, image assets, permissions and owner picture controls. Do not publish or generate images. Do not change CCFP, procedures, conditions or subscriptions.

## Changes
1. Move the existing three P56 poster attachments into an “Asthma action plans and inhaler tools” section in GP Aids: “Asthma Action Plan Infographic Poster”, “Asthma and Anaphylaxis Action Plans”, and “Asthma and COPD Inhaler Guide”. Preserve their existing images and captions. Make them accessible from the GP Aids chapter in Book without inserting or renumbering S entries. Remove their inline display from P56; retain the clinical advice about action plans and inhaler technique.
2. Rename the expandable “Original opening scenarios and discriminating questions” section to “Additional questions”. Keep every question and its clinical explanation.
3. Remove the “Source-content review limitations” display block from P56. Preserve useful consultation pearls in an ordinary expandable section, and retain review records and specific clinical safety cautions without claiming clinical verification.
4. Render positive examination signs and positive investigation findings in crimson, including their explicit finding text in tables. Keep normal findings, medicines and emergency actions visually distinct. Do not recolour every abnormal keyword indiscriminately.
5. Apply the updated naming rule: device-form medicinal products may show brand names alongside their generic identity where available. Preserve existing device brands; do not add an invented or unverified brand-to-formulation mapping. Examples permitted by the owner include inhalers, Implanon, Zoladex and Caverject. No mass rewriting of unrelated articles.

## Technical details
- The three existing poster assignments are in src/data/refs/plate-links.json under catalogue 62 and are currently shown by Examination in src/components/MasterSheet.tsx.
- The destination already exists at /gp-aids, with a Book link inside “GP Aids: Calculators, Questionnaires & Scores”. Reuse existing image rendering and editing support; keep the move durable through the plate-assignment generation path.
- Use a dedicated positive-finding style rather than changing all uses of hl-abn. Account for existing Step 8 colour overrides in src/styles.css.
- Keep the source asthma JSON unchanged unless required for the requested presentation changes. Preserve clinical review metadata.
- The device-brand exception, positive-finding colour and presentation wording rules are saved in project memory.

## Verification
- Add focused checks for poster placement, retained questions and finding styles; run the relevant existing tests.
- Check P56 and GP Aids in the running app on desktop and phone: posters absent inline on P56, all three available in GP Aids, “Additional questions” opens correctly, removed wording absent, positive findings crimson, navigation and owner picture controls preserved.
- Check the latest build result and report exactly what was changed and any unverified clinical details. No clinical dosing changes are included.
