# Add disability assessment scores to GP Aids

The Functional assessment page currently scores only Katz ADL. Barthel, Lawton IADL and WHODAS appear there only as text. This plan gives each disability score its own page that you can score by tapping answers, with result bands, next steps (aged care, NDIS, carer support, allied health), pitfalls and references.

## New scored pages
1. **WHODAS 2.0, 12-item**: 12 items rated 0–4 (none → extreme/cannot do), total 0–48. Covers cognition, mobility, self-care, getting along, life activities and participation. It is the WHO tool that NDIS and aged care reports accept.
2. **Barthel Index**: 10 activities, total 0–100. Below 20 total dependence, 20–60 severe, 61–90 moderate, 91–99 slight, 100 independent.
3. **Lawton–Brody IADL**: 8 activities, total 0–8.
4. **Modified Rankin Scale**: grades 0–6, for disability after a stroke or neurological illness.
5. **Clinical Frailty Scale**: levels 1–9, for older people. 5 or more means frail, which prompts a comprehensive geriatric assessment and care planning.
6. **ECOG / Karnofsky performance status**: ECOG 0–5 alongside Karnofsky 0–100%, for cancer and palliative care and fitness for treatment.

The Functional assessment page keeps Katz ADL and gains links to each new page. Each new page follows the existing layout and references (WHO, RACGP Silver Book, NICE, the original papers). Licensed tools such as FIM are named only, with a note that they need training or a licence.

## Technical details
- Add these entries to `GP_AIDS` in `src/lib/gpAids.ts` with the existing `e4`/`yes` helpers. Single-choice grades (Rankin, CFS, ECOG) are one item with labelled options.
- Add the new topic strings to the GP Aids chapter in `src/lib/chapters.ts` (append only).
- Add band-edge tests to `src/lib/gpAids.test.ts`: WHODAS max 48, Barthel 20/61/91/100, CFS 5 frail, Rankin 3.
- Check each new page opens and scores in the browser.
