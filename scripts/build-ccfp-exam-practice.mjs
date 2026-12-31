// Deterministic study adaptations. No models, network calls or source-bank writes.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const dir = 'exam-bank/exam-studio';
const flatten = value => typeof value === 'number' || typeof value === 'boolean' ? String(value) : typeof value === 'string' ? value : Array.isArray(value) ? value.map(flatten).join('\n') : value && typeof value === 'object' ? Object.entries(value).map(([key, val]) => `${key.replaceAll('_', ' ')}: ${flatten(val)}`).join('\n') : '';
const readBank = fmt => readdirSync(dir).filter(file => new RegExp(`^${fmt}-\\d+\\.json$`).test(file)).sort().flatMap(file => JSON.parse(readFileSync(`${dir}/${file}`, 'utf8')).items.map(item => ({ item, file })));
const warning = 'Original GP Atlas study adaptation, not an official CFPC question. Source clinical content and keys are retained, not independently verified against current Canadian guidance. Use for educational practice and check clinical decisions before use.';
const formatSource = 'https://www.cfpc.ca/en/education-professional-development/examinations-and-certification/certification-examination-in-family-medicine';
const sooPairs = new Map([
  ['CCE-00037', ['Erectile difficulty', 'Depressive symptoms and relationship impact']],
  ['CCE-00319', ['Falls and low glucose readings', 'Medicine and food-access concerns']],
  ['CCE-00590', ['Persistent acne', 'Bullying and loss of valued activities']],
  ['CCE-00591', ['Knee pain', 'Functional limitation and independence concerns']],
  ['CCE-00668', ['Anticoagulation interruption', 'Access to medicines']],
  ['CCE-00706', ['Depressive symptoms', 'Safety at home']],
  ['CCE-00739', ['Chronic pain', 'Sedative safety and work function']],
  ['CCE-00760', ['Chronic illness care', 'Family support and continuity']],
  ['OSCE-00222', ['Memory concerns', 'Decision-making and financial autonomy']],
  ['OSCE-00723', ['Cold-exposure illness', 'Housing and safe transport concerns']],
  ['OSCE-00960', ['Mood symptoms', 'Professional functioning and safe work cover']],
]);
const items = [], held = [];
for (const { item, file } of [...readBank('cce'), ...readBank('osce')]) {
  const sourceFormat = item.sid.startsWith('OSCE-') ? 'osce' : 'cce';
  const narrative = item.model_answer ?? item.model_answer_brief;
  const checklist = item.examiner_checklist ?? item.examiner_rubric;
  const concerns = sooPairs.get(item.sid);
  if (!concerns) continue;
  if (!Array.isArray(item.actor_prompts) || item.actor_prompts.length < 2 || !flatten(narrative).trim() || !item.scenario || !item.citation) {
    held.push({ source: item.sid, reason: 'Incomplete scenario, role-player material or clinical feedback/source.' }); continue;
  }
  items.push({ id: `CCFP-SOO-${item.sid}`, format: 'soo', title: item.title, scenario: item.scenario,
    instructions: flatten(item.candidate_instructions ?? item.candidate_task), concerns,
    patientScript: item.actor_prompts.map(flatten), patientOpening: flatten(item.simulated_patient_opening),
    examinerNarrative: flatten(narrative), checklist: flatten(checklist),
    prompts: ['Explore the patient’s concerns, their understanding, feelings, daily function and expectations.',
      'Discuss how the concerns relate to the patient’s circumstances and establish their priorities.',
      'Agree a feasible next step, explain uncertainty and check understanding and follow-up.'],
    warning, source: { format: sourceFormat, sid: item.sid, file, review: item.review, citation: item.citation,
      sha256: createHash('sha256').update(JSON.stringify(item)).digest('hex') },
    sourceFields: ['scenario', item.candidate_instructions ? 'candidate_instructions' : 'candidate_task', 'actor_prompts', item.model_answer ? 'model_answer' : 'model_answer_brief', item.examiner_checklist ? 'examiner_checklist' : 'examiner_rubric'] });
}
const regional = /\b(Australian?|PBS|MBS|Medicare|Centrelink|AHPRA|RACGP|ACRRM|eTG|AMH|NDIS|WorkCover|NHS|NICE|BNF|GMC|999|New Zealand|Māori|Pharmac|Medsafe|Austroads|UK|ACC)\b/i;
const dose = /\b\d+(?:\.\d+)?\s*(mg|micrograms?|mcg|units?)\b/i;
const seen = new Set();
// Reuse the first authored StAMPS question only: later parts may require undisclosed evolving facts.
let stampsAdded = 0;
for (const item of JSON.parse(readFileSync('exam-bank/studio-original/stamps.json', 'utf8'))) {
  if (stampsAdded >= 5) break;
  const part = item.parts?.[0];
  if (!part || !Array.isArray(part.options) || !Number.isInteger(part.correctIndex) || part.correctIndex < 0 || part.correctIndex >= part.options.length
    || !part.explanation || !item.scenario || item.scenario.split(/\s+/).length < 45
    || regional.test([item.scenario, part.prompt, ...part.options, part.explanation].join(' '))
    || dose.test([...part.options, part.explanation].join(' '))) continue;
  items.push({ id: `CCFP-SAMP-${item.id}-P1`, format: 'samp', title: item.title, scenario: item.scenario,
    task: `Select 1 option. ${part.prompt}`, options: part.options, answerCount: 1, correctIndices: [part.correctIndex], explanation: part.explanation,
    warning, source: { format: 'stamps', sid: item.id, file: '../studio-original/stamps.json', part: 0, review: item.review ?? 'Source review not supplied',
      citation: item.references ?? null, sha256: createHash('sha256').update(JSON.stringify(item)).digest('hex') },
    sourceFields: ['scenario', 'parts[0].prompt', 'parts[0].options', 'parts[0].correctIndex', 'parts[0].explanation'] });
  stampsAdded++;
}
for (const { item, file } of readBank('kfp')) {
  if (items.length >= 50) break;
  const task = flatten(item.task), options = item.options, keys = item.correct_indices;
  const limit = /(?:select|choose)(?:\s+up to)?\s+(\d+)/i.exec(task);
  const n = limit ? Number(limit[1]) : 0;
  const shown = ['scenario', 'task', 'options', 'explanation'].map(key => flatten(item[key])).join('\n');
  if (!n || n > 6 || !Array.isArray(options) || !Array.isArray(keys) || keys.length !== n || new Set(keys).size !== n
    || !keys.every(key => Number.isInteger(key) && key >= 0 && key < options.length)
    || !flatten(item.scenario).trim() || flatten(item.scenario).split(/\s+/).length < 45 || !flatten(item.explanation).trim()
    || regional.test(shown) || dose.test(shown) || /question\s*[12]|penalty|one.*each|one.*decision|for each/i.test(task)) continue;
  // Do not assume the source's answer_texts are aligned: check the keyed strings themselves.
  if (Array.isArray(item.answer_texts) && (item.answer_texts.length !== keys.length ||
    !item.answer_texts.every(answer => keys.some(key => options[key] === answer)))) {
    held.push({ source: item.sid, reason: 'Source key/answer-text mismatch.' }); continue;
  }
  const identity = flatten(item.scenario) + '\n' + task + '\n' + JSON.stringify(options);
  if (seen.has(identity)) continue;
  seen.add(identity);
  items.push({ id: `CCFP-SAMP-${item.sid}`, format: 'samp', title: item.title, scenario: item.scenario, task,
    options, answerCount: n, correctIndices: keys, explanation: item.explanation,
    warning, source: { format: 'kfp', sid: item.sid, file, review: item.review,
      citation: item.citation ?? null, sha256: createHash('sha256').update(JSON.stringify(item)).digest('hex') },
    sourceFields: ['scenario', 'task', 'options', 'correct_indices', 'explanation'] });
}
if (new Set(items.map(item => item.id)).size !== items.length) throw new Error('Duplicate CCFP identifiers');
const output = { version: 1, formatChecked: '2026-12-18', formatSource, warning,
  counts: { soo: items.filter(item => item.format === 'soo').length, samp: items.filter(item => item.format === 'samp').length },
  items, held, limitations: ['SOO-style feedback is source-derived practice feedback, not the official CFPC marking scheme.',
    'SAMP-style short-menu adaptations retain existing clinical cases/keys, not newly reviewed Canadian SAMPs.',
    'No additional clinical facts, doses, patient answers or examination findings were generated.',
    'The requested 600 SOO / 500 SAMP target is not delivered by this batch.'] };
const bytes = JSON.stringify(output, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(`${dir}/ccfp-practice.json`, 'utf8') !== bytes) throw new Error('CCFP output differs from deterministic source build');
} else writeFileSync(`${dir}/ccfp-practice.json`, bytes);
console.log(JSON.stringify({ ...output.counts, total: items.length, held: held.length }));
