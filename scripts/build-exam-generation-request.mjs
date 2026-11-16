#!/usr/bin/env node
/**
 * Offline exam-specific generation request builder.
 * Produces a reviewable prompt packet; does NOT call an AI model, publish or score.
 * Usage: node scripts/build-exam-generation-request.mjs <examId> <domain> [--verified]
 * --verified is intentionally not an override: official blueprint review must be
 * recorded in source data and pending entries remain blocked.
 */
import { readFileSync } from 'node:fs';
const base = new URL('../src/data/exam-studio/', import.meta.url);
const policy = JSON.parse(readFileSync(new URL('generation-policy.v1.json', base), 'utf8'));
const blueprints = JSON.parse(readFileSync(new URL('blueprints.v1.json', base), 'utf8'));
const [examId, domain] = process.argv.slice(2);
if (!examId || !domain) {
  console.error('Usage: node scripts/build-exam-generation-request.mjs <examId> <clinicalDomain>');
  process.exit(2);
}
const exam = blueprints.exams.find(e => e.id === examId);
const profile = policy.exams[examId];
if (!exam || !profile) {
  console.error('Unknown examId. Valid IDs: ' + Object.keys(policy.exams).join(', '));
  process.exit(2);
}
if (exam.status !== 'verified-core') {
  console.error('BLOCKED: official blueprint not yet verified for ' + examId + ' (' + exam.status + ')');
  process.exit(3);
}
if (!exam.sources?.some(s => s.authority === 'official' && s.verifiedOn)) {
  console.error('BLOCKED: no dated official source verification');
  process.exit(3);
}
const packet = {
  type: 'UNOFFICIAL_PRACTICE_DRAFT_REQUEST',
  generationEnabled: false,
  examId,
  examName: exam.exam,
  authority: profile.authority,
  candidateLevel: profile.level,
  jurisdiction: profile.jurisdiction,
  clinicalDomain: domain,
  examFormat: exam.format,
  blueprintVersion: blueprints.blueprintVersion,
  blueprintStatus: exam.status,
  officialSources: exam.sources.filter(s => s.authority === 'official'),
  constraints: [
    'Create an original educational case, never a recalled or confidential exam question.',
    'Follow published examining-body assessment instructions; do not invent domain weights or station durations.',
    'Use the appropriate undergraduate graduation or postgraduate fellowship standard.',
    'Use country-specific clinical guidance and explicit source links.',
    'Include an unambiguous answer key, explanations, distractor rationale where applicable, and safety-critical errors.',
    'Label all material unofficial and draft; require clinical and blueprint review before release.'
  ],
  requiredOutputFields: policy.outputContract.required,
  reviewStatus: policy.outputContract.reviewStatus,
  authorisedForAutomaticGeneration: false,
  authorisedForAutomaticScoring: false
};
console.log(JSON.stringify(packet, null, 2));
