# GP Atlas Part 4 — selected-topic reconciliation audit

**Audit date:** 19 December 2026  
**Scope:** First 11 selected source topics in the consolidated 329-topic build queue (source numbers 1, 2, 8, 9, 10, 15, 21, 22, 23, 24 and 25).  
**Method:** Compared the recovered source-body records with the actual candidate chapter JSON, not title/slug similarity alone. “Partial overlap” means some relevant material exists but does not adequately cover the selected procedure. Source drafts are not counted as completed atlas chapters. None of these records is clinically signed off.

## Results

| Source # | Selected topic | Existing chapter comparison | Status |
|---:|---|---|---|
| 1 | Bartholin abscess incision and Word catheter | Generic abscess I&D chapter is not a Word-catheter chapter. A separate Word-catheter source draft exists, and Aussie source import #60 is linked for review. | Partial overlap — requires a dedicated, clinically reviewed Word-catheter chapter. |
| 2 | Anterior epistaxis: cautery and Rapid Rhino | Sheet 040 has a short cautery/packing section; Procedure 030 contains a broader epistaxis pathway. The Rapid Rhino source draft contains device-specific instructions that need reconciliation against current device guidance. | Partial overlap — consolidate and expand; do not count as complete. |
| 8 | Anterior shoulder dislocation reduction | Automated mapping to painful shoulder examination/injection is unrelated. No adequate reduction chapter confirmed in this comparison. | Not covered by mapped chapter — new or correctly linked reduction chapter required. |
| 9 | Nursemaid’s elbow reduction | Mapped elbow-dislocation reduction chapter concerns a different injury and is not a pulled-elbow chapter. | Not covered — separate paediatric pulled-elbow chapter required. |
| 10 | Ring removal from swollen finger | Mapped tick-removal chapter is unrelated. | Not covered — dedicated ring-entrapment chapter required. |
| 15 | Diagnostic and therapeutic paracentesis | No adequate canonical procedure chapter found in the checked atlas records. Source draft exists but contains rigid technique and treatment statements requiring current review. | Not covered — new hospital/specialist-scope framework required. |
| 21 | Suprapubic cystostomy insertion | Automated mapping to IUD insertion is clinically unrelated. Source draft exists but contains high-risk blind/trocar procedural detail that must not be published as a GP how-to. | Not covered — specialist/hospital recognition, indications, contraindications, complications and referral framework only. |
| 22 | Greater saphenous vein venous cutdown | Automated mapping to umbilical venous catheterisation is unrelated. Source draft exists. | Not covered — rare emergency/specialist procedure; recognition, context, competency and escalation framework only. |
| 23 | Chest tube removal and suture management | Automated mapping to peripheral IV cannulation is unrelated. Chest-drain insertion material is not a substitute for removal guidance. Source draft exists and includes rigid removal criteria that require specialist protocol review. | Not covered — hospital chest-drain removal and post-removal monitoring framework required. |
| 24 | Ganglion cyst aspiration/injection | Knee/shoulder joint aspiration chapter does not adequately cover wrist/digital ganglion anatomy, diagnosis or the specific procedure. | Partial overlap — distinct ganglion chapter or carefully scoped linked subsection required. |
| 25 | Acrochordon/skin-tag excision | A broader electrosurgery/curettage chapter mentions skin tags and snip excision, but the selected source includes lesion selection, anaesthesia and haemostasis detail that is not yet verified as adequately covered. | Partial overlap — expand/verify the existing skin-lesion chapter; avoid a duplicate if the body comparison confirms coverage. |

## Batch totals

- **Fully covered by an adequate existing chapter:** 0
- **Partially covered / requires merge or expansion:** 4
- **Not adequately covered by an existing chapter:** 7
- **Clinically approved/release-ready:** 0

All 11 have recovered source drafts. That is not the same as 11 completed clinical chapters. Several source drafts contain rigid doses, procedural measurements, absolute claims or high-risk instructions that must be independently checked and rewritten before use.

## Corrections to automated crosswalk

The following mappings are explicitly rejected as clinically unrelated:
- #8 shoulder dislocation → painful shoulder examination/injection.
- #9 pulled elbow → elbow dislocation reduction.
- #10 ring removal → tick removal.
- #21 suprapubic cystostomy → IUD insertion.
- #22 venous cutdown → umbilical venous catheterisation.
- #23 chest tube removal → peripheral IV cannulation.

#1, #2, #24 and #25 have only partial overlap; do not mark them complete based on title similarity.

## Next audit batch

Continue in consolidated build-list order with the next selected topics: #28, #34, #35, #38, #47, #50, #51, #54, #62 and #72. Compare actual source bodies and canonical chapter JSON before assigning status.
