# Mixed clinical and administrative sheets (Type B)

## What you will get

Sheets that combine a clinical assessment with paperwork or an eligibility decision will open in one purpose-built layout, in the same visual style as P1: first the request and its rules, then the targeted clinical assessment, then the decision and the document. Purely non-clinical sheets (ethical dilemmas, complaints, records, billing) are left exactly as they are.

Each sheet uses only its own existing wording. No AI writing, no rewritten sheet files, no changed P numbers or links, nothing published.

## Which sheets

Found today among the sheets that are not on the P1 layout:

| Group | Sheets found | Examples |
|---|---|---|
| Driving and transport licence medicals | 2 | Fitness to drive assessment |
| Aviation, diving and safety-critical work | 5 | Pilot fitness after fainting; commercial diving fitness |
| Workers compensation and work injury | 9 | Workers compensation certificate; progress report; return to work |
| Fitness for work and pre-employment | 9 | Pre-employment medical; confined-space clearance; employer-requested assessment |
| Centrelink, disability and carer evidence | 12 | Centrelink medical certificate; Disability Support Pension evidence; NDIS evidence |
| Insurance, superannuation and compensation | 9 | Life insurance report; income protection; third-party insurer report |
| Certificates tied to a clinical assessment | 16 | Time off work; fitness-for-work after illness; modified duties; immigration medical; sport clearance |

That is 62 sheets by title: 18 already classed semi-clinical, 40 currently shown as non-clinical with their clinical content hidden, and 4 clinical request sheets.

In addition, the other 107 sheets already classed Type B (health checks, screening results, prevention and lifestyle advice, travel and aviation advice, results explanation) get the same layout, so all of Type B looks and reads the same way.

Not every title match is truly mixed. Before switching, I will remove from the list the ones that are really ethical dilemmas (for example "a patient asks the GP to backdate a certificate", "an employer requests a diagnosis without consent") and safeguarding sheets; those stay non-clinical. The final list by P number goes in the audit report, with each excluded sheet and the reason.

## The mixed layout

```text
Top banner: type of request, patient's words, what is being asked
Key objectives

Part 1 — The request
  1  Purpose and authority      who asked, which form or scheme, deadline, consent
  2  Rules that apply           duties, standards and sources already in the sheet
  3  Safety check first         only where the sheet has emergency content;
                                red / amber / green card when the sheet has one
                                (no well/unwell triage or ABCDE otherwise)

Part 2 — Targeted clinical assessment
  4  Focused history            the sheet's own questions, numbered, with cues
  5  Function and risk factors
  6  Focused examination        positive findings in crimson
  7  Office tests and scoring tools
  8  Further investigations, pathology, imaging   only when the sheet has them
  9  Conditions that change the decision          the sheet's differential table

Part 3 — Decision and document
  10 Decision pathway           fit / fit with conditions / unfit, or eligible / not
  11 Issues and how to resolve them
  12 What to write              sample wording and documents already in the sheet
  13 Treatment where indicated  the sheet's own medicines and doses, clearly secondary
  14 Agreed actions, follow-up and review date
  15 Referral, safety-netting, key points
GP domains, completion checklist, references
```

Rules:

- No SOCRATES, no forced ABCDE, no medicines step when the sheet has none.
- A step with nothing in the sheet is left out.
- Nothing is borrowed from another sheet or matched by keyword.
- Owner Edit, Hide/Show and picture tools stay; readers get no editing tools.

## Checks before I report it done

1. Every statement each sheet showed in its previous layout still appears; and the clinical content that was hidden on the 40 non-clinical-styled sheets is now shown. Any sheet that fails stays on its previous layout and is listed by P number.
2. Sheet files unchanged; P numbers, links and Book listings unchanged.
3. Purely non-clinical, mental health, keep-original and P1 clinical sheets confirmed unchanged.
4. One sheet from each of the seven groups opened on desktop and phone, with screenshots of the driving, Centrelink and workers compensation sheets shown to you.
5. Existing tests plus new ones for the mixed list and layout rules.

## What this does not do

It does not write missing content. Where a mixed sheet lacks something important (for example the driving sheet has no private versus commercial standard table, or a certificate sheet has no sample wording), the audit report will list the gap by P number so you can decide whether to have it written.

## Technical details

- New `mixedSheets.ts` in `src/lib`: explicit list of catalogue numbers by group (built from the title scan, then pruned), plus all sheets where `classifyPresentation` is "B"; `KEEP_ORIGINAL`, `mentalHealthAssessment` and P1 sheets excluded.
- New `MixedSheet.tsx` reusing the P1 building blocks (`Sec`, banner, section navigation, `Step11Matrix`, `InvestigationRows`, `RiskAssessment`, `ConsultDomains`, crimson findings, `highlightClinical`); reads `template.context / duties / issues / actions / documents / sampleWording`, accepting both the text-list and the table forms those fields take in existing sheets, and `professionalSections`.
- `p.$num.tsx` routes mixed sheets to `MixedSheet` before the Type B/C branches; `ModifiedPresentation` and `AdminSheets` remain for everything else.
- Preservation test modelled on `masterRollout.test.tsx`, comparing against the previous `ModifiedPresentation` / `AdminSheets` output.
- Audit report in `docs/audits/`; `src/components/AGENTS.md` and roadmap updated.
