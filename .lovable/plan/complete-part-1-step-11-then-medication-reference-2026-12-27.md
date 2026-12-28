# Complete Part 1 Step 11, then Medication Reference

## Agreed priorities and scope

1. Complete the clinical content of Part 1 presentation Step 11, not merely its column layout.
2. Expand Medication Reference using verified prescribing and PBS information.
3. Keep P280 in **Musculoskeletal System & Spine** and place P318 in **Sports Medicine & Injuries**, preserving both numbers, content and links.
4. Apply the sea-green VCE diamond emblem uploaded on 26 December at 04:10 UTC, keeping the existing 7 mm placement and matching browser tab icon.

Preserve the existing GP Atlas design, all original sections, tables, medication details, picture identities, navigation, subscriptions and owner/editor permissions. Do not modify Part 5, unrelated course apps, examination banks or rare ECG chapters in this work. Preserve existing masquerade rows, but do not add new masquerade treatment text. Non-clinical presentations retain their own frameworks.

## Confirmed starting point

- Step 11 already has nine columns: condition; cardinal features and distinguishing clues; investigations and expected findings; initial management; medication; adult dose; common side effects; contraindications and cautions; disposition and follow-up.
- The fresh packaged-source dry run covers **1,876 sheets and 47,813 condition-row identities**, with **25,799 lacking management text**. These are repeated presentation-specific rows, not 25,799 distinct diseases. This audit does not count every missing medication cell or establish what saved owner edits display.
- Medication Reference’s catalogue contains **2,791 records: 2,789 index-only and two source-linked drafts**. Its existing colours are not evidence that the records are clinically complete.
- P280 is catalogue item 164, “I have muscle cramps”; P318 is item 1168, “I have muscle cramps during prolonged exercise.” Catalogue numbers 280 and 318 are different topics and must not be moved by mistake.

## Apply the supplied logo as a small independent correction

- The uploaded Sea-Green_VCE_Diamond_Emblem.png is available; the shared header, front page, Atlas and Book currently reference an emblem asset created on 23 December.
- Replace that shared artwork with the supplied sea-green emblem, not a generated recreation. Preserve the existing 7 mm top-left placement and make the browser tab icon match.
- Verify the front page, shared header, Atlas, Book and browser icon at desktop and phone sizes; do not redesign the pages. Complete this small correction independently of the clinical research batches.

## 1. Establish the effective, column-by-column baseline

- Inspect saved presentation bodies and review records in Lovable Cloud before editing, then compare them with packaged sources and the displayed Step 11. Preserve saved owner wording and resolve precedence explicitly; a source-file correction alone must not be reported as a visible correction.
- Inventory each of the nine columns per condition and treatment option. Count empty values, placeholder wording, unmatched regimens and genuinely non-applicable fields separately.
- Distinguish initial management from medication completeness: a row with one management sentence is not complete if its dose or precautions are absent.
- Produce a current completion register with stable presentation number, catalogue ID, chapter, condition, affected columns, source references and verification status.
- Prioritise not-to-be-missed conditions and unsafe/mismatched existing recommendations, then common conditions, followed by uncommon and rare conditions chapter by chapter.

## 2. Fill Part 1 Step 11 from relevant evidence

- Research each exact condition and clinical context, using Australian guidelines and official product information first. Cross-check new or changed clinical facts against three credible independent sources; use appropriate international sources when needed and identify jurisdictional differences.
- Record identifiable source title, organisation, date/version, URL and the fact supported. Do not imply access to paywalled AMH or Therapeutic Guidelines material that was not actually consulted. Record disagreements and unresolved evidence instead of inventing consensus.
- Restore already-authored information that is missing because of matching or display defects before writing new clinical text.
- Populate cardinal and discriminating features, indicated investigations with expected findings, immediate/non-drug management, medication options, doses, adverse effects, precautions, and specific disposition/follow-up where supported.
- For medicines, include the indication, route, frequency, duration, maximum and titration where applicable. Retain monitoring, interactions, serious adverse effects and renal/hepatic, pregnancy and paediatric precautions alongside the relevant regimen. Do not put child-specific doses into an adult-dose cell without explicit separation.
- Cover the relevant medicine classes and alternatives, not just a first-line drug. Keep generic names and the existing vaccine/device-product brand exceptions.
- Where a drug or investigation is not indicated, state the clinically justified reason. Do not replace unknown information with “not applicable,” zero doses, generic antibiotics, or unrelated referrals.
- Reuse sourced information only for the exact condition and compatible indication, age group, setting and formulation. Keep each drug, dose and safety detail aligned as one treatment option.
- Apply targeted additions and documented corrections, preserving unrelated original text. Retain existing provenance and actual review records; source checking must not automatically mark an entire sheet as clinician-reviewed.
- Check and save each completed chapter batch. Continue through the registered gaps; leave unresolved items explicitly open with the precise evidence needed, not marked complete.

## 3. Correct the two chapter placements

- Verify P280 remains under Musculoskeletal System & Spine.
- Give P318 an explicit Sports Medicine & Injuries home without moving the whole sports catalogue section or changing other presentations.
- Verify Book listings, search results, P-prefixed links, direct catalogue links, chapter returns and previous/next neighbours. Do not merge the two distinct presentations or renumber anything.

## 4. Expand Medication Reference after Step 11

- Start with medicines used in the completed presentation tables, then extend the remaining catalogue in tracked batches. Salt variants and historical international records are not automatically equivalent to currently available Australian products.
- Populate verified class, indication, adult/child dosing, routes, frequencies, duration/maxima, contraindications, hypersensitivity, common and serious adverse effects, interactions, monitoring and special-population precautions.
- Verify Australian availability and product-specific details rather than copying a related drug record.
- Replace the generic PBS lookup-only text with dated, verified information where available: formulation/strength, relevant indication, listing status, restrictions and authority requirements. Preserve a current lookup link; distinguish no listing from not yet checked.
- Keep the five existing distinct colours: drug name green, class purple, dose rust, hypersensitivity crimson and PBS indigo. Retain written labels so meaning does not depend on colour.
- Keep incomplete records honestly distinguished from completed records. Do not present the reference as approved for prescribing or comprehensively reviewed while gaps remain.

## Technical implementation

- Continue authoring presentation JSON in the existing data folders and loading sheets individually by HTTP; do not bundle the full clinical corpus into the server.
- Extend the audit beyond the existing management-only check to inspect the effective merged rows and individual regimen fields, including meaningful placeholders and applicability.
- Preserve exact clinical-identity matching and explicit author mappings; do not introduce loose keyword matching for treatment selection.
- Correct the existing presentation adapter or column rendering only when it loses legitimate source content. Preserve aligned option order and all existing treatment entries.
- Keep Medication Reference’s catalogue and embedded offline copy synchronised through a deterministic, repeatable update process, with a parity check to prevent later rebuilding from losing corrections.
- Use a source/completion register and targeted diffs, not duplicate full backups or an uncontrolled bulk rewrite. No runtime AI, scheduled paid writer, new database schema or permission changes are proposed.
- Update the current roadmap and audits during implementation, recording completed batches separately from remaining work.

## Verification and completion criteria

- Test exact-condition matching, wrong-context rejection, missing-cell detection, genuinely non-applicable fields, medication-option alignment, source preservation and catalogue/offline parity.
- Verify representative high-risk and routine corrected sheets at desktop and phone sizes, with all nine columns readable and original later sections still present.
- Check saved-edited and packaged-only sheets, citations/review-filter distinctions, owner/editor controls and signed-out reader behaviour.
- Check P280/P318 navigation and Medication Reference’s search, detail view, colours, dosing and PBS sections in the running app.
- Re-run the full gap inventory after each batch. Report presentations and conditions changed, columns filled, remaining gaps and unverified references; a smaller management-only count is not proof of full completion.
- Finish applicable tests and the current build checks, save the changes, and do not publish automatically.

## Limits and trade-offs

This is a substantial clinical-content task, not a single styling fix. Work in verified chapter batches without claiming the whole atlas is finished from a sample. When accessible evidence cannot support a cell, retain an explicit unresolved entry and its reason rather than fabricate a dose or safety claim. Availability of reference material and clinician review remain separate from structural completeness.


## Medication Reference batch — flucloxacillin (2026-12-28)

- Promoted the existing flucloxacillin index entry to a **source-linked draft** with Australian PI/CMI, formulation/brand, adult PI example, paediatric limitations, allergy/hepatic contraindications, clinically important interactions (paracetamol/HAGMA, warfarin, methotrexate, probenecid, voriconazole), adverse effects, monitoring, pregnancy/lactation, renal/hepatic cautions and PBS provenance.
- Synced `public/tools/prescribing/catalogue.json` and the embedded offline seed in `public/tools/prescribing/index.html`; added a targeted regression test and a batch audit at `docs/audits/medication-reference-flucloxacillin-20261228.json`.
- Important unresolved items remain explicit: no numeric renal adjustment table; paediatric age-fraction statements are not weight-based dosing; current indication-specific regimen/duration must be checked in AMH/Therapeutic Guidelines; live PBS schedule must be checked before prescribing; current lactation guidance should supersede conservative older PI wording.
- This is AI-drafted, unreviewed clinical content. Automated tests and app preview were not run/verified.


## Medication Reference batch — doxycycline and metronidazole (2026-12-28)

- Promoted both catalogue entries to **source-linked drafts** using Australian product information/CMI and PBS schedule evidence.
- Doxycycline now records product-leaflet adult examples, tetracycline age/pregnancy/lactation cautions, intracranial hypertension and photosensitivity risks, key interactions, hepatic safety updates, and formulation-specific PBS restrictions. General paediatric dosing is intentionally unresolved.
- Metronidazole now records indication-specific prescribing caveats, the PI maximum daily dose, anaerobic spectrum limitation, important interactions (warfarin, lithium, disulfiram/alcohol, enzyme inducers, busulfan/QT risk), neurological/hepatic warnings and formulation-specific PBS notes. No universal paediatric regimen is asserted.
- Catalogue and offline seed synchronised; regression tests added; audit saved at `docs/audits/medication-reference-doxycycline-metronidazole-20261228.json`.
- Automated tests and app preview remain unverified. Both records are AI-drafted and unreviewed; consult current TG/AMH and exact brand PI before prescribing.


## Medication Reference batch — trimethoprim and nitrofurantoin (2026-12-28)

- Promoted both entries to **source-linked drafts** using Australian PI/CMI sources and the Queensland Primary Clinical Care Manual.
- Trimethoprim now captures product-specific UTI dosing examples, renal limits, folate/bone-marrow suppression, hyperkalaemia, and major interactions with warfarin, methotrexate, RAAS blockers, potassium-sparing diuretics, phenytoin and digoxin. PBS remains explicitly not checked.
- Nitrofurantoin now captures macrocrystal-specific dose examples, the lower-UTI-only tissue limitation, G6PD/term pregnancy cautions, pulmonary/hepatic/neurological toxicity, key interactions and the PI's conflicting renal thresholds. PBS remains explicitly not checked.
- Catalogue and offline seed synchronised; targeted regression tests added; audit saved at `docs/audits/medication-reference-trimethoprim-nitrofurantoin-20261228.json`.
- Both records remain AI-drafted/unreviewed. Automated tests and app preview were not run. Nitrofurantoin's product-specific renal threshold discrepancy and paediatric PI limitations are flagged rather than silently resolved.


## Medication Reference batch — azithromycin and clarithromycin (2026-12-28)

- Promoted both antibacterial index entries to **AI-drafted, source-linked development drafts** using Australian product information/CMI and TGA safety material.
- Azithromycin includes PI adult and paediatric examples, QT-prolongation/cardiovascular safety warning, interaction and special-population cautions. TGA advises considering a screening ECG in patients at high risk of prolonged QTc.
- Clarithromycin includes Klacid immediate-release adult/paediatric PI examples, renal dose reduction at CrCl <30 mL/min, QT risk and major CYP3A4/P-glycoprotein interactions.
- PBS status for both medicines remains explicitly **not checked**. Doses are product-information examples, not universal empiric regimens; modified-release clarithromycin requires separate product-specific checking.
- Catalogue and embedded offline seed updated; targeted regression tests added; audit saved at `docs/audits/medication-reference-azithromycin-clarithromycin-20261228.json`.
- Tests, independent post-write parity read, build and app preview were not run/verified. Both records remain unreviewed and require clinician/pharmacist review before clinical use.
