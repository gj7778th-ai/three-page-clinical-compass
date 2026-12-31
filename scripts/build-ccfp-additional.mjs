// Source-only additional study cases. No models, network, original-bank writes or clinical rewriting.
import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = 'exam-bank/exam-studio', output = `${root}/ccfp-additional.json`;
const flatten = value => typeof value === 'string' ? value : Array.isArray(value) ? value.map(flatten).join('\n') : value && typeof value === 'object' ? Object.entries(value).map(([key, val]) => `${key.replaceAll('_', ' ')}: ${flatten(val)}`).join('\n') : value == null ? '' : String(value);
const old = ['ccfp-practice', 'soo-samp-practice'].flatMap(file => JSON.parse(readFileSync(`${root}/${file}.json`, 'utf8')).items);
const seen = new Set(old.map(item => `${item.format}:${item.source.sid}`));
const signatures = new Set(old.map(item => `${item.format}:${item.scenario}:${item.task ?? item.instructions ?? ''}:${JSON.stringify(item.options ?? [])}`));
const regional = /\b(Australian?|PBS|MBS|Medicare|Centrelink|AHPRA|RACGP|ACRRM|eTG|AMH|NDIS|WorkCover|NHS|NICE|BNF|GMC|999|New Zealand|Māori|Pharmac|Medsafe|Austroads|UK|ACC|RFDS)\b/i;
const warning = 'Original GP Atlas source-based study adaptation, not an official CFPC question or a complete calibrated SOO station. Clinical source content is not independently verified against current Canadian guidance. No patient facts or clinical treatment were newly written.';
const items = [], held = [];
for (const format of ['cce', 'osce', 'kfp']) {
  let accepted = 0;
  const target = format === 'kfp' ? 50 : 25;
  for (const file of readdirSync(root).filter(file => new RegExp(`^${format}-\\d+\\.json$`).test(file)).sort()) {
    for (const source of JSON.parse(readFileSync(`${root}/${file}`, 'utf8')).items) {
      if (accepted >= target) break;
      const type = format === 'kfp' ? 'samp' : 'soo', sid = source.sid ?? source.id;
      const scenario = flatten(source.scenario), task = flatten(source.task);
      const instructions = flatten(source.candidate_instructions ?? source.candidate_task);
      const narrative = flatten(source.model_answer ?? source.model_answer_brief);
      const shown = [scenario, task, instructions, narrative, flatten(source.options), flatten(source.explanation)].join('\n');
      if (!sid || seen.has(`${type}:${sid}`) || scenario.split(/\s+/).length < 45 || regional.test(shown)) continue;
      const identity = `${type}:${scenario}:${type === 'samp' ? task : instructions}:${JSON.stringify(source.options ?? [])}`;
      if (signatures.has(identity)) continue;
      const provenance = { format, sid, file, review: source.review ?? 'Source review not supplied', citation: source.citation ?? null, sha256: createHash('sha256').update(JSON.stringify(source)).digest('hex') };
      let item;
      if (type === 'soo') {
        const script = source.actor_prompts;
        const checklist = flatten(source.examiner_checklist ?? source.examiner_rubric);
        if (!narrative || !checklist || !instructions || !Array.isArray(script) || script.length < 2) continue;
        item = { id: `CCFP-ADD-SOO-${sid}`, format: type, title: source.title, scenario, instructions,
          patientScript: script.map(flatten), patientOpening: flatten(source.simulated_patient_opening), examinerNarrative: narrative,
          checklist: [checklist], prompts: ['Explore the patient’s concerns and how the problem affects daily life.', 'Explain your reasoning and clarify uncertainty using the information supplied.', 'Agree priorities, check understanding and describe follow-up.'], warning, source: provenance };
      } else {
        const options = source.options, keys = source.correct_indices;
        const match = /(?:select|choose)(?:\s+up to)?\s+(\d+)/i.exec(task), limit = match ? Number(match[1]) : 0;
        if (!limit || limit > 6 || !Array.isArray(options) || !Array.isArray(keys) || keys.length !== limit || new Set(keys).size !== limit || !keys.every(k => Number.isInteger(k) && k >= 0 && k < options.length) || !flatten(source.explanation)) continue;
        if (Array.isArray(source.answer_texts) && (source.answer_texts.length !== keys.length || !source.answer_texts.every(answer => keys.some(k => options[k] === answer)))) { held.push({ sid, reason: 'Source answer text does not match retained keys.' }); continue; }
        if (/question\s*[12]|penalty|one.*each|one.*decision|for each/i.test(task)) continue;
        item = { id: `CCFP-ADD-SAMP-${sid}`, format: type, title: source.title, scenario, task, options, answerCount: limit, correctIndices: keys, explanation: source.explanation, warning, source: provenance };
      }
      items.push(item); seen.add(`${type}:${sid}`); signatures.add(identity); accepted++;
    }
  }
}
if (new Set(items.map(item => item.id)).size !== items.length) throw new Error('Duplicate additional IDs');
const data = { version: 1, warning, counts: { soo: items.filter(item => item.format === 'soo').length, samp: items.filter(item => item.format === 'samp').length }, items, held };
const bytes = JSON.stringify(data, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (!existsSync(output) || readFileSync(output, 'utf8') !== bytes) throw new Error('Additional CCFP cases differ from source build');
} else if (process.argv.includes('--write')) {
  if (existsSync(output) && readFileSync(output, 'utf8') !== bytes) throw new Error('Refusing to replace an existing additional bank');
  if (!existsSync(output)) writeFileSync(output, bytes, { flag: 'wx' });
}
console.log(JSON.stringify({ ...data.counts, total: items.length, held: held.length, written: process.argv.includes('--write') }));