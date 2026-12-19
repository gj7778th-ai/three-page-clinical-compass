# Part 4 — Duplicate and non-go procedure audit

**Updated:** 19 December 2026  
**Status:** Rolling catalogue audit; not clinical sign-off or a declaration that every source chapter has been individually reviewed.

## Audit scope and counting rules

Part 4 is a multi-source collection, not one flat list. Current repository inventory records:
- 369 main atlas index records: 353 substantive sheets and 16 aliases.
- 700 recovered numbered compendium drafts.
- 61 separate Aussie Procedure Atlas source chapters, of which 41 have preliminary links to main atlas slugs and 20 remain without a canonical link.
- 228 entries in the base source catalogue.
- Earlier PR topics also exist and must be reconciled separately.

Do not add these figures to claim a unique procedure count. The 700-item title-similarity triage reports 89 probable overlaps, 146 manual-review candidates and 465 with no close title match. Those are search candidates only, not confirmed duplicates or clinical matches.

## Current catalogue reduction decision (19 December 2026)

The 700 recovered drafts are now represented by a reduced working index at `drafts/hidden-sheets/gp-procedure-catalogue-index.json`. It excludes entries mapped as specialist-only procedures, duplicate source records and probable overlaps already covered by a canonical chapter. Original numbered source drafts remain archived; they have not been deleted.

The reduced working index contains **514 entries**: 353 pending content audit, 160 held for content-level overlap review, and the lower-lip mucocele exception. The 700-source reduction removes 120 specialist-only procedures, merges 58 probable overlaps into mapped chapters, and removes 8 duplicate source records from the active index. These categories reconcile to all 700 source entries. The 514 are not 514 clinically approved or proven-unique procedures; the 160 held items and 353 pending-content-audit items remain subject to source-body review.

**Explicit exception:** lower-lip mucocele remains in the active working catalogue at the user's direction. Its draft has been rewritten to remove unsafe universal excision claims and to emphasise scope, diagnostic uncertainty, consent, histopathology and referral.

**New chapter:** Dental Trauma Management has been added as Procedure 365, focused on GP triage and first aid. Definitive dental procedures remain dentist / specialist-led.

## Confirmed duplicate

| Canonical item | Duplicate item | Topic | Decision |
|---:|---:|---|---|
| 363 | 567 | Punctal plug insertion | Keep 363 as canonical; merge any useful unique details from 567. Both excluded from active GP how-to catalogue as ophthalmology-only. |

## Integrated into existing chapters — do not create another chapter

| Compendium item | Existing destination | Action |
|---:|---|---|
| 355 | Sheet 006 — Shave, Punch & Incisional Biopsies | Add dermatofibroma diagnostic selection and referral safeguards; no routine excision recipe. |
| 360 | Sheet 033 — Lower Lip Wedge Excision & Vermilion Realignment | Keep pre-anaesthetic vermilion marking as a preparatory substep, not a standalone tattooing procedure. |
| 348 | Sheet 039 — Cryotherapy, Electrotherapy & Curettage | Plantar wart cryotherapy integrated. |
| 352–353 | Procedure 049 — Treatment of Warts and Molluscum Contagiosum | Cantharidin and paediatric molluscum curettage integrated with jurisdiction/safety caveats. |

## Non-go for routine GP procedural how-to

“Non-go” means do not publish a step-by-step GP procedure guide or imply routine GP suitability. Retain a concise educational page only where it helps recognition, initial safety, referral and escalation.

| Item | Procedure | Classification | Recommended content |
|---:|---|---|---|
| 356 | Neurofibroma subcutaneous excision | Specialist-only / case-selected | Recognise solitary vs plexiform disease, assess NF1 context and red flags, refer; no routine office dissection/cautery instructions. |
| 357 | Lower-lip mucocele excision | Retained by explicit user instruction | Scope-limited GP educational chapter retained; no universal excision recipe; refer atypical, recurrent, complex or out-of-scope lesions. |
| 358 | Ranula marsupialisation | Oral-maxillofacial / ENT specialist surgery | Recognition, floor-of-mouth/airway warning signs and urgent referral; no operative steps. |
| 359 | Oral leukoplakia incisional biopsy | Oral medicine/dental/oral-maxillofacial/ENT pathway | Cancer-risk assessment and prompt site-appropriate referral; do not transfer skin punch technique to oral mucosa. |
| 361 | Chalazion incision and curettage | Ophthalmology procedure | Conservative care, red flags, recurrent/atypical lesion assessment and referral; no transconjunctival operative steps. |
| 362 | Pterygium excision with conjunctival autograft | Ophthalmic surgery | Recognition, visual/ocular-surface assessment and referral; no surgical how-to. |
| 363 | Punctal plug insertion | Ophthalmology procedure; duplicate of 567 | Dry-eye selection, contraindications, complications and referral only; merge duplicate source. |
| 364 | Nasolacrimal probing and syringing | Ophthalmology lacrimal procedure | Epiphora assessment, dacryocystitis exclusion and referral; no probing/syringing instructions. |

## Existing high-risk release blocks carried forward

The earlier audit identified seven legacy FPM chapters that require specialist clinical review before any procedural release: FPM 078 adult intubation/airway management; FPM 079 cricothyroidotomy; FPM 081 tension pneumothorax decompression; FPM 083 pericardiocentesis; FPM 089 central venous catheterisation; FPM 098 adult intraosseous access; and FPM 139 procedural sedation. These were rewritten as safety frameworks in the hidden review library but remain specialist-review items, not proof of operator credentialling.

## Rules for the remaining audit

1. **Exact duplicate:** same procedure and same clinical purpose; nominate one canonical slug and merge useful unique content.
2. **Near duplicate / partial overlap:** similar title but different patient group, anatomy, indication, technique or competency; keep only if the distinction is clinically useful and explicit.
3. **Alias:** navigation/search synonym, not a second procedure or chapter.
4. **Non-go:** obsolete, unsafe, unsupported, specialist-only, or requires facilities/governance not appropriate to routine GP office practice. Preserve source provenance but block GP how-to publication.
5. **Review required:** potentially appropriate in a defined setting, but not releasable until current Australian guidance, competence, equipment, consent, referral and follow-up are verified.
6. **No close title match does not mean unique:** compare source text and clinical purpose before deciding.
7. Preserve source numbers, IDs and slugs. Do not delete source drafts or change public release settings during audit.
8. Images remain deferred until the associated text audit and clinical review are complete.

## Audit limitation

This register contains confirmed decisions for the items listed above and a rolling triage of the wider catalogue. It does **not** claim that all 700 compendium records, all 369 main-atlas records, all 61 Aussie chapters or all earlier PR topics have already been individually compared and clinically reviewed. Continue the audit batch-by-batch and update this register as duplicates, non-go items and review decisions are confirmed.


## Link to the complete 700-topic reconciliation

The complete item-by-item list of probable overlaps, manual-review candidates, no-close-title-match candidates, quarantined entries and within-source duplicate candidates is maintained in `docs/part4-700-topic-reconciliation.md`. No-close-title-match entries are candidates for additional coverage, not confirmed unique procedures.
