// Deterministic split of recovered chat exam replies into single Exam Bank items.
// Copies the reply's wording only; anything that cannot fill the Exam Bank shape is flagged, never completed.
import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const DRAFTS = 'drafts/chat-extracts';
const strip = (s) => s.replace(/\*\*/g, '').replace(/^\s*[*-]\s+/, '').replace(/[│┌┐└┘├┤─┬┴┼]/g, '').trim();
const letter = (s) => s.trim().toUpperCase().charCodeAt(0) - 65;
const START = /^(#{3,4})\s+(MCQ-REV-\d+|KFP-REV-\d+|EMQ\b|Theme:|CCE-REV-\d+|ACRRM StAMPS Station|\d+\.\s+Complete CCE)/;

/** Split one reply into raw sections, ignoring the summary written before "Content:". */
export function sections(md) {
  const at = md.indexOf('\nContent:\n');
  const lines = (at >= 0 ? md.slice(at + 10) : md).split('\n'), out = [];
  let cur = null;
  for (const line of lines) {
    const m = line.match(START), h3 = /^###\s/.test(line);
    if (m) { cur = { heading: line.replace(/^#+\s*/, ''), lines: [], stamps: /StAMPS/.test(m[2]) }; out.push(cur); continue; }
    if (h3 && cur && !cur.stamps) { cur = null; continue; }
    if (cur) cur.lines.push(line);
  }
  return out;
}
const kindOf = (h) => (/^MCQ/.test(h) ? 'mcq' : /^KFP/.test(h) ? 'kfp' : /^(EMQ|Theme:)/.test(h) ? 'emq' : 'cce');

function parseMcq(s, id) {
  const options = [], stem = [], why = [];
  let answer = -1, phase = 'stem';
  for (const raw of s.lines) {
    const l = raw.trim();
    const opt = l.match(/^[*-]\s+(?:\*\*)?([A-H])\.(?:\*\*)?\s+(.+)$/);
    const ans = l.match(/(?:Correct Answer:\*\*\s*\*\*|Answer:\s*)([A-H])\b\.?\**\s*(.*)$/);
    if (/^#{4}\s*Answer/.test(l)) { phase = 'why'; continue; }
    if (ans) { answer = letter(ans[1]); phase = 'why'; if (strip(ans[2])) why.push(strip(ans[2])); continue; }
    if (opt && phase !== 'why') { options.push(strip(opt[2])); phase = 'opts'; continue; }
    if (!l || /^---+$/.test(l) || /^\*\*(Context|Primary Alignment|Difficulty)/.test(l)) continue;
    if (phase === 'stem') stem.push(strip(l)); else if (phase === 'why') why.push(strip(l));
  }
  return { id, stem: stem.join(' '), options, answer, why: why.join(' ') };
}

function parseKfp(s, id) {
  const title = s.heading.split('|')[1]?.trim() ?? s.heading;
  const qs = [], stem = [];
  let cur = null;
  for (const raw of s.lines) {
    const l = raw.trim();
    if (!l || /^---+$/.test(l)) continue;
    const q = l.match(/^\*\*(Q\d+\..+?)\*\*$/) || (/^#{4}\s*Task\s*\d+/.test(l) ? [l, l.replace(/^#+\s*/, '')] : null);
    if (/^#{4}\s*Marking/.test(l)) { cur = { q: 'Marking key', text: [], options: [], answer: '', marking: true }; qs.push(cur); continue; }
    if (q) { cur = { q: q[1], text: [], options: [], answer: '' }; qs.push(cur); continue; }
    if (!cur) { stem.push(strip(l)); continue; }
    if (cur.marking) { cur.text.push(strip(l)); continue; }
    if (/^\*\*Answer:\*\*/.test(l)) { cur.answer = strip(l.replace(/^\*\*Answer:\*\*/, '')); cur.inAnswer = true; continue; }
    if (cur.inAnswer) { cur.answer += ' ' + strip(l); continue; }
    const inline = [...l.matchAll(/(\d+)\.\s+(.+?)(?=\s+\d+\.\s+|$)/g)];
    if (/^\d+\.\s/.test(l) && inline.length) { for (const m of inline) cur.options.push(strip(m[2])); continue; }
    cur.text.push(strip(l));
  }
  const marking = qs.find((x) => x.marking);
  const questions = qs.filter((x) => !x.marking).map((x) => {
    const nums = [...x.answer.split(/\(|—|\./)[0].matchAll(/\b(\d{1,2})\b/g)].map((m) => Number(m[1]) - 1).filter((i) => i >= 0 && i < x.options.length);
    const max = Number((x.q + ' ' + x.text.join(' ')).match(/up to (\d+)|List (\d+)/i)?.slice(1).find(Boolean) ?? nums.length);
    return { q: [x.q, ...x.text].join(' '), options: x.options, max, answers: [...new Set(nums)], why: x.answer };
  });
  if (marking && questions.length) questions[questions.length - 1].why += ` ${marking.text.join(' ')}`;
  return { id, title, stem: stem.join(' '), questions };
}

function parseEmq(s, id) {
  const theme = (s.heading.split('|')[1] ?? s.heading.replace(/^Theme:\s*/, '')).replace(/\(\d+ cases.*?\)/, '').trim();
  const options = [], stems = new Map(), answers = new Map();
  let phase = '', caseNo = 0;
  for (const raw of s.lines) {
    const l = raw.trim();
    if (/Options/.test(l) && /^(#|\*\*)/.test(l)) { phase = 'opts'; continue; }
    if (/Case Scenarios|^\*\*Cases/.test(l)) { phase = 'cases'; continue; }
    if (/^#{4}\s*Answers/.test(l)) { phase = 'answers'; continue; }
    const opt = l.match(/^[*-]\s+(?:\*\*)?([A-Z])\.(?:\*\*)?\s+(.+)$/);
    if (phase === 'opts' && opt) { options.push(strip(opt[2])); continue; }
    const hc = l.match(/^#{5}\s*Case\s*(\d+)/);
    if (hc) { caseNo = Number(hc[1]); continue; }
    const inline = l.match(/^(\d+)\.\s+(.+?)\s*→\s*\*\*([A-Z])\*\*\s*(.*)$/);
    if (phase === 'cases' && inline) { stems.set(Number(inline[1]), strip(inline[2])); answers.set(Number(inline[1]), { a: letter(inline[3]), why: strip(inline[4]).replace(/^\(|\)$/g, '') }); continue; }
    if (phase === 'cases' && caseNo && l) { stems.set(caseNo, ((stems.get(caseNo) ?? '') + ' ' + strip(l)).trim()); continue; }
    const ah = l.match(/^\*\s+\*\*Case\s*(\d+):\s*([A-Z])\b/);
    if (phase === 'answers' && ah) { caseNo = Number(ah[1]); answers.set(caseNo, { a: letter(ah[2]), why: '' }); continue; }
    if (phase === 'answers' && caseNo && answers.has(caseNo) && l && !/^---+$/.test(l)) answers.get(caseNo).why = (answers.get(caseNo).why + ' ' + strip(l).replace(/^\*?(Discriminator|Reference):\*?\s*/, '$1: ')).trim();
  }
  const vignettes = [...stems.keys()].sort((a, b) => a - b).map((k) => ({ stem: stems.get(k), answer: answers.get(k)?.a ?? -1, why: answers.get(k)?.why ?? '' }));
  return { id, theme, options, vignettes };
}

function parseCce(s, id) {
  const L = s.lines.map((l) => l.trim()).filter((l) => l && !/^(---+|```.*|=+|-{5,}|[┌└├][─┬┴┼┐┘┤]+)$/.test(l));
  const title = s.stamps ? `ACRRM StAMPS — ${s.heading.replace(/^ACRRM StAMPS Station:\s*/, '')}` : (L.find((l) => /^STATION:/.test(l))?.replace(/^STATION:\s*\S+\s*\|\s*/, '') ?? s.heading.split('|')[1]?.trim() ?? s.heading);
  const brief = [], tasks = [], examiner = [], domains = new Set();
  let phase = 'brief';
  for (const l of L) {
    for (const d of l.matchAll(/\b(D[1-5]|RD\d)\b/g)) domains.add(d[1]);
    if (/RACGP Competencies:/.test(l)) continue;
    if (/Candidate Tasks:|Examiner prompts|Structured Examiner Viva/i.test(l)) { phase = 'tasks'; continue; }
    if (/^\[(SIMULATED|EXPECTED|EXAMINER)|What the examiner expects|Marking Grid|Critical Safety Flags|Fatal errors/i.test(l)) {
      phase = 'examiner'; const rest = strip(l.replace(/^.*?(Fatal errors|Critical Safety Flags[^:]*):\**/i, 'Fatal errors:'));
      if (/Fatal errors:\s*\S/.test(rest)) examiner.push(rest); continue;
    }
    if (s.stamps && /^#{4}\s*Question/.test(l)) { tasks.push(l.replace(/^#+\s*/, '')); phase = 'model'; continue; }
    if (s.stamps && /^\*\*Examiner:\*\*/.test(l)) { tasks[tasks.length - 1] += ` — ${strip(l.replace(/^\*\*Examiner:\*\*/, '')).replace(/^\*|\*$/g, '')}`; continue; }
    if (/^(Format|Station|\*\*Examination:|\*\*Station Duration)/.test(l) && phase === 'brief') { brief.push(strip(l)); continue; }
    const text = strip(l.replace(/^>\s*/, '').replace(/^\d+\.\s+/, ''));
    if (!text || /Domain Mapping:|Candidate Model Response:/.test(text)) continue;
    if (phase === 'brief') brief.push(text.replace(/^Stem:\s*/, ''));
    else if (phase === 'tasks') { const m = text.match(/^(.+?\?)\s*\((.+)\)$/); if (m) { tasks.push(m[1]); examiner.push(m[2]); } else tasks.push(text); }
    else examiner.push(text);
  }
  return { id, title, brief: brief.join(' '), tasks, examiner, domains: [...domains], ...(s.stamps ? { format: 'ACRRM StAMPS' } : {}) };
}

/** Problems that stop an item from loading; empty means it fits the Exam Bank shape. */
export function validateItem(type, it) {
  const p = [];
  if (type === 'mcq') {
    if (!it.stem) p.push('No question stem.');
    if (it.options.length < 2) p.push('Fewer than 2 options.');
    if (!(it.answer >= 0 && it.answer < it.options.length)) p.push('Answer does not point to a listed option.');
    if (!it.why) p.push('No explanation.');
  } else if (type === 'kfp') {
    if (!it.stem) p.push('No case stem.');
    if (!it.questions.length) p.push('No questions.');
    it.questions.forEach((q, i) => {
      if (q.options.length < 2) p.push(`Question ${i + 1} is write-in with no options to choose from.`);
      else if (!q.answers.length || q.answers.some((a) => a < 0 || a >= q.options.length)) p.push(`Question ${i + 1} answers do not point to listed options.`);
      else if (q.answers.length > q.max) p.push(`Question ${i + 1} has more answers than its selection limit.`);
    });
  } else if (type === 'emq') {
    if (it.options.length < 2) p.push('Fewer than 2 options.');
    if (it.vignettes.length < 8 || it.vignettes.length > 10) p.push(`Has ${it.vignettes.length} cases; EMQ sets need 8–10.`);
    it.vignettes.forEach((v, i) => { if (!(v.answer >= 0 && v.answer < it.options.length)) p.push(`Case ${i + 1} answer does not point to a listed option.`); });
  } else {
    if (!it.brief) p.push('No candidate brief.');
    if (!it.tasks.length) p.push('No candidate tasks.');
    if (!it.examiner.length) p.push('No examiner notes.');
  }
  return p;
}

/** Split every reply; exclusive create, never overwrites. */
export function splitAll(root, { write = false } = {}) {
  const base = resolve(root, DRAFTS, 'exam'), report = { items: [], skipped: [] }, seen = new Map();
  if (!existsSync(base)) return report;
  for (const sub of readdirSync(base).sort()) for (const name of readdirSync(join(base, sub)).sort().filter((f) => f.endsWith('.md'))) {
    const msg = name.replace(/\D/g, ''), md = readFileSync(join(base, sub, name), 'utf8');
    for (const s of sections(md)) {
      const type = kindOf(s.heading);
      const tag = (s.heading.match(/(MCQ-REV-\d+|KFP-REV-\d+|CCE-REV-\d+)/)?.[1] ?? s.heading.match(/STATION:\s*(CCE-\d+)/)?.[1]
        ?? s.lines.join('\n').match(/STATION:\s*(CCE-\d+)/)?.[1] ?? `${type.toUpperCase()}-${s.heading.replace(/^[^|:]*[|:]\s*/, '').replace(/[^A-Za-z0-9]+/g, '-').slice(0, 30)}`).replace(/-$/, '');
      const id = `REC-${msg}-${tag}`;
      const item = type === 'mcq' ? parseMcq(s, id) : type === 'kfp' ? parseKfp(s, id) : type === 'emq' ? parseEmq(s, id) : parseCce(s, id);
      const problems = validateItem(type, item);
      const key = `${type}:${(item.stem ?? item.brief ?? item.theme ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 120)}`;
      if (seen.has(key)) problems.push(`Duplicate of ${seen.get(key)}.`); else seen.set(key, id);
      const out = `converted/exam/${type}/${id}.json`;
      report.items.push({ id, type, source: `exam/${sub}/${name}`, file: out, title: item.title ?? item.theme ?? s.heading, problems });
      const path = resolve(root, DRAFTS, out);
      if (existsSync(path)) { report.skipped.push({ id, reason: 'Already split; left unchanged.' }); continue; }
      if (write) { mkdirSync(resolve(root, DRAFTS, 'converted/exam', type), { recursive: true }); writeFileSync(path, JSON.stringify(item, null, 1), { flag: 'wx' }); }
    }
  }
  if (write) { mkdirSync(resolve(root, DRAFTS, 'converted/exam'), { recursive: true }); writeFileSync(resolve(root, DRAFTS, 'converted/exam/report.json'), JSON.stringify(report, null, 1)); }
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const write = process.argv.includes('--write');
  const r = splitAll(process.cwd(), { write });
  console.log(JSON.stringify({ mode: write ? 'write' : 'dry-run', items: r.items.map((i) => ({ id: i.id, type: i.type, problems: i.problems })) }, null, 1));
}
