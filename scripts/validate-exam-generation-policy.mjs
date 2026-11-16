#!/usr/bin/env node
import { readFileSync } from 'node:fs';
const base = new URL('../src/data/exam-studio/', import.meta.url);
const policy = JSON.parse(readFileSync(new URL('generation-policy.v1.json', base), 'utf8'));
const blueprints = JSON.parse(readFileSync(new URL('blueprints.v1.json', base), 'utf8'));
const errors = [];
const ids = new Set();
for (const exam of blueprints.exams) {
  if (ids.has(exam.id)) errors.push('Duplicate blueprint: ' + exam.id);
  ids.add(exam.id);
  const p = policy.exams[exam.id];
  if (!p) errors.push('Missing generation profile: ' + exam.id);
  else {
    if (!['undergraduate', 'postgraduate'].includes(p.level)) errors.push('Invalid level: ' + exam.id);
    if (!p.jurisdiction || !p.authority || p.practiceOnly !== true) errors.push('Incomplete jurisdiction/authority: ' + exam.id);
  }
  if (exam.status === 'verified-core' && !exam.sources?.some(s => s.authority === 'official' && s.verifiedOn)) errors.push('Unverified official blueprint: ' + exam.id);
  if (exam.specialtyPercentages != null && !Array.isArray(exam.specialtyPercentages)) errors.push('Invalid specialty allocation: ' + exam.id);
}
for (const id of Object.keys(policy.exams)) if (!ids.has(id)) errors.push('Orphan profile: ' + id);
if (policy.enabled !== false || policy.outputContract.automatedScoringEnabled !== false || policy.outputContract.officialEndorsement !== false) errors.push('Unsafe generation/scoring/endorsement flag');
if (!policy.requiredChecks?.length || !policy.outputContract.required?.includes('safetyCriticalErrors')) errors.push('Missing safety controls');
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log('PASS: ' + ids.size + ' exam blueprint/profile pairs; automatic generation and scoring disabled');
