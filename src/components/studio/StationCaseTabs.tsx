import { useEffect, useState } from 'react';
import { hasEvidence, NO_EVIDENCE_NOTE, type MaterialGroup } from '@/lib/caseMaterials';

/** Organisational practice cues only; they introduce no diagnosis, result or treatment. */
export function practicePrompts(authored: string): string[] {
  return [authored.trim() || 'What further information would you seek before proceeding?',
    'Explain the reasoning behind your approach and how you would address uncertainty.',
    'How would you agree the next steps with the patient and check their understanding?'];
}

export function patientSummary(scenario: string): string {
  const lines = scenario.split(/\n+|(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  const selected = lines.filter((line) => /\b(age|year.old|lives?|work|occupation|medicines?|medications?|allerg|history|family|children|partner|wife|husband)\b/i.test(line));
  return selected.join('\n') || 'No separate patient health summary is supplied. Refer to the scenario; do not assume missing history is negative.';
}

/** Candidate views contain only already-available scenario/material, never the role-player script or marking key. */
export function StationCaseTabs({ scenario, candidateInstructions = '', summary, material = [], groups, examiner = false, submitted = false, narrative = '', patientScript = '' }: {
  scenario: string; candidateInstructions?: string; summary?: string; material?: string[]; groups?: MaterialGroup[]; examiner?: boolean; submitted?: boolean; narrative?: string; patientScript?: string;
}) {
  const [active, setActive] = useState('Candidate Instructions');
  useEffect(() => setActive('Candidate Instructions'), [scenario]);
  const mayReview = examiner || submitted;
  const tabs = ['Candidate Instructions', 'Materials', 'Examiner Instructions', 'Patient Health Summary', ...(mayReview ? ['Patient / Role-player Scenario'] : [])];
  const current = tabs.includes(active) ? active : 'Candidate Instructions';
  const body = current === 'Candidate Instructions' ? [scenario, candidateInstructions].filter(Boolean).join('\n\n')
    : current === 'Patient Health Summary' ? summary || patientSummary(scenario)
    : current === 'Materials' ? material.join('\n\n') || 'No additional student material is supplied at this stage. Task-specific material remains available under each task.'
    : current === 'Patient / Role-player Scenario' ? patientScript || 'No separate role-player script is supplied for this station.'
    : !mayReview ? 'Examiner instructions are available after submission or in examiner mode. Marking and role-player disclosures remain concealed.'
    : narrative || 'No authored examiner narrative is supplied. Use the original scenario and task instructions; do not invent findings or marking points.';
  return <section aria-label="Station case resources" className="rounded-md border bg-card p-3">
    <div role="tablist" aria-label="Case information" className="flex flex-wrap gap-2">
      {tabs.map((tab) => <button key={tab} type="button" role="tab" aria-selected={current === tab} onClick={() => setActive(tab)} className={`rounded-md border px-3 py-1.5 text-sm font-semibold ${current === tab ? 'bg-primary text-primary-foreground' : ''}`}>{tab}</button>)}
    </div>
    {current === 'Materials' && groups?.length
      ? <div role="tabpanel" aria-label={current} className="mt-3 space-y-3 text-sm leading-relaxed">
          {groups.map((g) => <div key={g.heading}><h4 className="font-bold">{g.heading}</h4><ul className="list-disc space-y-1 whitespace-pre-line pl-5">{g.lines.map((l, i) => <li key={i}>{l}</li>)}</ul></div>)}
          {material.length > 0 && <div><h4 className="font-bold">Other material</h4><p className="whitespace-pre-line">{material.join('\n\n')}</p></div>}
          {!hasEvidence(groups) && !material.length && <p className="text-muted-foreground">{NO_EVIDENCE_NOTE}</p>}
        </div>
      : <div role="tabpanel" aria-label={current} className="mt-3 whitespace-pre-line text-sm leading-relaxed">{body}</div>}
    {current === 'Examiner Instructions' && mayReview && <p className="mt-2 text-xs text-muted-foreground">Source-derived examiner material for practice, not an official college marking rubric.</p>}
  </section>;
}
