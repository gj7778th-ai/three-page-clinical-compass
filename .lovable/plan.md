# Asthma only — P1 presentation layout

## Scope
Update only the existing **P56 — Asthma Symptoms** presentation (catalogue 62, `/p/62`). Keep its existing number: do not create a duplicate or renumber it. Do not change CCFP, procedures, conditions, subscriptions or any other presentation. Do not publish.

The current asthma JSON has no `redesign` block; the master-template activation list currently contains chest pain (catalogue 26) only.

## Layout to show
Use the actual chest-pain P1 visual structure, with asthma's own wording and findings, not chest-pain clinical text.

```text
GP ATLAS | P56 — ASTHMA SYMPTOMS
Diagnosis, exacerbations and long-term maintenance
Section navigation · Key consultation objectives

1A  Well / Unwell / Emergency
    Asthma-specific red / amber / green action card
1B  Emergency actions visible · ABCDE expandable
                    ↓
2A  What brings you in today?
    Asthma opening wording · When did symptoms start?
    Focused respiratory questions and diagnostic cues
2B  Risk factors · Other histories · Medicines · ICE

3   Focused examination: technique / finding / meaning / limits
4   Positive examination signs and existing accuracy information
5   Immediate and bedside office tests
6   Clinical risk assessment and existing scoring tools
7   Further investigations and workup
8   Pathology: positive results and interpretation
9   Imaging: findings and interpretation
10  Existing asthma decision pathway
11  Differential diagnosis matrix
12  Condition / medication / adult dose / effects / cautions
13  Procedures | Home care and monitoring
14  Medicine reference and safety
15–19  Separate P1 cards, retaining their original content
Domains of General Practice · References · Navigation
```

Purple conditions, green medicines and management, blue tests, dark-orange abnormal findings and red danger signals. Keep wording readable, doses prominent and navigation usable on phones. No patient-entry fields.

## Implementation order
1. Inventory every existing asthma section, subsection, table, medicine and reference. Check for saved owner/editor content before editing so it cannot silently mask the update.
2. Add an asthma-specific `redesign` block without rewriting existing fields. Preserve all original clinical content and sequence; map focused questions, examination findings, management and medication reference into P1 cards. Use asthma's respiratory history rather than chest-pain questions or SOCRATES.
3. Verify any new or modified clinical advice against accessible current Australian sources. Derive action-card wording from asthma's existing triage and disposition information, checking clinical safety. Do not invent doses, diagnostic accuracy, PBS claims or references; explicitly flag unavailable verification.
4. Activate catalogue 62 only. If the shared P1 reader has chest-pain-specific assumptions, make narrowly guarded asthma support, leaving P1 and every other presentation unchanged. Retain existing owner/editor controls and access permissions.
5. Compare rendered asthma against the preservation checklist, including history cues and limitations, examinations, all medicine information and references. Add focused tests for asthma-only activation and content preservation.
6. Check the running asthma page on desktop and phone, including section navigation and ABCDE expansion. Read the build check and run relevant tests. Show the actual rendered layout here with screenshots, P56 and its page link; distinguish verified results from unresolved clinical review items. Do not report a mock-up as a completed sheet.

## Technical details
- Source: `src/data/pres/0062.json`.
- Activation: `src/lib/masterTemplate.ts`, preserving catalogue 26.
- Reader: `src/components/MasterSheet.tsx`; existing `/p/$num` route already selects it for activated sheets with redesign data.
- Keep original source fields unchanged; add presentation metadata only and preserve provenance.
- No generated media, AI model calls, mass sheet rewrites or private-storage uploads. Lovable editing/chat usage can still consume credits; this is not a promise of free platform usage.

## Completion boundary
Stop after asthma is updated and its actual layout is shown. Any missing clinical evidence or saved-content conflict must be reported specifically, not silently replaced. Other requested work stays untouched.
