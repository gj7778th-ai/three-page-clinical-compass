# Own format for administrative and non-clinical presentations

About 143 presentations are currently recognised as administrative (certificates, Centrelink/NDIS/disability forms, workers compensation, complaints, ethical dilemmas, medicolegal). Today they still get the clinical 5-page layout with some boxes hidden. They will get their own 2–3 page layout, chosen by type.

## The six admin formats
Each sheet keeps the same banner, page numbering and colours, but the steps change by type:

1. **Certificates and clearances** (sick leave, return to work, sport, fitness for work, customs letter)
   Step 1 Purpose and who is asking → Step 2 Facts to confirm (dates, diagnosis, function) → Step 3 Brief targeted check → Step 4 What you can and cannot certify (no backdating, honesty) → Step 5 Wording template → Step 6 Records, billing item, follow-up.
2. **Forms and reports** (Centrelink med cert, DSP, NDIS, disability, insurance, immigration, workers compensation)
   Purpose and form name → evidence needed (diagnosis, treatment tried, functional impact by domain, prognosis, permanence) → functional assessment checklist → writing tips and common rejection reasons → consent and release of information → time, fee/MBS and follow-up.
3. **Complaints and difficult encounters** (complaint, abusive or threatening patient, demands for antibiotics, tests or drugs)
   Safety first → listen and acknowledge → clarify the issue → explain your position → options and resolution → document, escalate (practice manager, AHPRA, indemnity insurer) and self-care.
4. **Ethical and medicolegal dilemmas** (confidentiality, capacity, refusal of treatment, colleague error or impairment, gifts, record changes, court/coroner)
   The dilemma in one line → ethical principles at stake → legal duties in Australia (mandatory reporting, privacy law, guardianship) → options weighed → recommended action → who to call (indemnity insurer, AHPRA, RACGP) → documentation.
5. **Planning conversations** (advance care directive, DNR, power of attorney, guardianship)
   Readiness and who should be present → values and goals → capacity check → state-specific forms → copies and sharing (My Health Record) → review dates.
6. **Work and employment** (pre-employment, employer requests, workplace accommodations)
   Consent and what the employer may know → task demands → assessment → fitness category and restrictions → report wording → review.

All formats end with a short GP Domains and safety check strip (purple checklist), and keep the useful existing content (admin workbook, references).

## Fix wrong sorting
Some clinical counselling topics are wrongly marked administrative (e.g. pregnancy termination, grief after miscarriage, stillbirth, abnormal prenatal screening). These go back to the clinical format.

## Technical details
- `src/lib/nonClinical.ts`: add `adminKind(n, title)` returning one of six kinds (or null); tighten rules so pregnancy/grief/counselling topics stay clinical.
- New static templates per kind in `src/data/refs/admin-formats.json` (credit-free), read via a helper in `src/lib/gpAtlas.ts`.
- New `src/components/AdminSheets.tsx` rendering 2–3 sheets from the template plus any existing sheet data (title, references, admin workbook, specific notes).
- `src/routes/p.$num.tsx`: if `adminKind` is set, render the admin sheets instead of the clinical five.
- Add a small test checking a few titles map to the right kind (e.g. Centrelink → forms, backdate certificate → ethical, miscarriage grief → clinical).
- No AI calls, so no credits used.
