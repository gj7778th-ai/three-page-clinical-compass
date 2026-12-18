import { useState } from 'react';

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
export function StationCaseTabs({ scenario, summary, material = [], examiner = false, submitted = false, narrative = '', patientScript = '' }: {
  scenario: string; summary?: string; material?: string[]; examiner?: boolean; submitted?: boolean; narrative?: string; patientScript?: string;
}) {
  const [active, setActive] = useState('Scenario');
  const mayReview = examiner || submitted;
  const tabs = ['Scenario', 'Patient Health Summary', 'Student Material', ...(mayReview ? ['Patient / Role-player Scenario', 'Examiner Narrative'] : [])];
  const current = tabs.includes(active) ? active : 'Scenario';
  const body = current === 'Scenario' ? scenario
    : current === 'Patient Health Summary' ? summary || patientSummary(scenario)
    : current === 'Student Material' ? material.join('\n\n') || 'No additional student material is supplied at this stage. Task-specific material remains available under each task.'
    : current === 'Patient / Role-player Scenario' ? patientScript || 'No separate role-player script is supplied for this station.'
    : narrative || 'No authored examiner narrative is supplied. Use the original scenario and task instructions; do not invent findings or marking points.';
  return <section aria-label="Station case resources" className="rounded-md border bg-card p-3">
    <div role="tablist" aria-label="Case information" className="flex flex-wrap gap-2">
      {tabs.map((tab) => <button key={tab} type="button" role="tab" aria-selected={current === tab} onClick={() => setActive(tab)} className={`rounded-md border px-3 py-1.5 text-sm font-semibold ${current === tab ? 'bg-primary text-primary-foreground' : ''}`}>{tab}</button>)}
    </div>
    <div role="tabpanel" aria-label={current} className="mt-3 whitespace-pre-line text-sm leading-relaxed">{body}</div>
    {current === 'Examiner Narrative' && <p className="mt-2 text-xs text-muted-foreground">Source-derived examiner material for practice, not an official college marking rubric.</p>}
  </section>;
}
