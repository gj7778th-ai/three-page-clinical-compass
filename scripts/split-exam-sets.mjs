// Split recovered chat replies that hold EMQ sets ("Option List" + "##### Case N") and numbered MCQ sets
// ("#### Question N" + "MCQ Answers") into single exam-bank items. Deterministic: copies the reply's words only.
// Output: drafts/chat-extracts/converted/exam/<type>/REC-<msg>-<tag>.json (exclusive create); items are appended to report.json.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { validateItem } from './split-exam-drafts.mjs';

const DRAFTS = 'drafts/chat-extracts';
const clean = (s) => s.replace(/\*\*|__|`/g, '').replace(/(^|\s)\*(\S[^*]*?)\*/g, '$1$2').replace(/^\s*[*•-]\s+/gm, '').replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n').trim();
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const L = (c) => c.charCodeAt(0) - 65;

/** Option lines: "* **A.** text" or "| **A** | text |". */
export function parseOptions(text) {
  const opts = [];
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*[*-]\s*\*\*([A-Z])[.)]\*\*\s*(.+)$/) ?? line.match(/^\s*\|\s*\*\*([A-Z])\*\*\s*\|\s*(.+?)\s*\|?\s*$/);
    if (m && L(m[1]) === opts.length) opts.push(clean(m[2]));
  }
  return opts;
}

function letterFrom(s, options) {
  const m = s.match(/^\s*\**\s*([A-Z])[.):\s]/);
  if (m && L(m[1]) < options.length) return L(m[1]);
  const t = norm(s);
  const i = options.findIndex((o) => t && (norm(o).startsWith(t.slice(0, 40)) || t.startsWith(norm(o).slice(0, 40))));
  return i;
}

function blocks(text, re) {
  const out = [], lines = text.split('\n');
  let cur = null;
  for (const line of lines) {
    const m = line.match(re);
    if (m) { cur = { n: Number(m[1]), lines: [] }; out.push(cur); continue; }
    if (/^#{1,4}\s/.test(line)) cur = null;
    else if (cur) cur.lines.push(line);
  }
  return out;
}

/** One EMQ set from a level-3 section. */
export function parseEmqSet(sec, id, keySec) {
  const options = parseOptions(sec.body);
  const answers = new Map();
  // Separate answer key: "#### 1. Correct Answer: A. text" followed by explanation bullets.
  for (const b of blocks(keySec?.body ?? '', /^####\s*(\d+)\.\s*Correct Answer/)) answers.set(b.n, { ans: '', why: clean(b.lines.join('\n')) });
  for (const m of (keySec?.body ?? '').matchAll(/^####\s*(\d+)\.\s*Correct Answer:?\s*(.+)$/gm)) answers.get(Number(m[1])).ans = m[2].replace(/\*\*/g, '');
  for (const m of sec.body.matchAll(/^\s*[*-]\s*\*\*Case (\d+):\s*([^*]+?)\*\*\s*$([\s\S]*?)(?=^\s*[*-]\s*\*\*Case \d+:|^#{1,4}\s|(?![\s\S]))/gm))
    answers.set(Number(m[1]), { ans: m[2], why: clean(m[3]) });
  // Marking key: "* **Case 1 — Key: B [text]**" followed by rationale lines.
  for (const m of sec.body.matchAll(/^\s*[*-]\s*\*\*Case (\d+)\s*[—–-]\s*Key:\s*([^\n]+?)\*\*\s*$([\s\S]*?)(?=^\s*[*-]\s*\*\*Case \d+\s*[—–-]|^#{1,4}\s|(?![\s\S]))/gm))
    answers.set(Number(m[1]), { ans: m[2], why: clean(m[3]) });
  // Numbered layout: "1. **Case 1 (Title)**" with "* **Vignette**:", "* **Matching Answer**: **E**", "* **Clinical Discriminator**:".
  const numbered = [...sec.body.matchAll(/^\s*\d+\.\s+\*\*Case (\d+)\b[^\n]*\n([\s\S]*?)(?=^\s*\d+\.\s+\*\*Case \d+|^#{1,4}\s|^-{3,}\s*$|(?![\s\S]))/gm)];
  if (numbered.length && !/^#####\s*Case/m.test(sec.body)) return { id, theme: clean(sec.heading.replace(/^#+\s*/, '')), options, vignettes: numbered.map((m) => {
    const t = m[2];
    const stem = clean(t.match(/\*\*Vignette\*\*:?\s*([\s\S]*?)(?=^\s*[*-]\s*\*\*Matching Answer|(?![\s\S]))/m)?.[1] ?? '');
    const ans = t.match(/\*\*Matching Answer\*\*:?\s*\*{0,2}([A-Z])\b/)?.[1];
    const why = clean(t.match(/\*\*Clinical Discriminator\*\*:?\s*([\s\S]*)$/)?.[1] ?? '');
    return { stem, answer: ans && L(ans) < options.length ? L(ans) : -1, why };
  }) };
  const vignettes = blocks(sec.body, /^#####\s*Case\s+(\d+)/).map((b) => {
    const txt = b.lines.join('\n');
    const ca = txt.match(/\*\*(?:Correct )?Answer:?\*{0,2}:?\s*\*{0,2}([^\n]+)/i);
    const rat = txt.match(/Rationale[^:]*:\*{0,2}\s*([\s\S]*)$/i);
    const stem = clean(txt.split(/^\s*[*-]?\s*\*\*(?:Correct )?Answer/im)[0]);
    const alt = answers.get(b.n);
    const ansText = ca ? ca[1].replace(/\*\*/g, '') : alt?.ans ?? '';
    return { stem, answer: letterFrom(ansText, options), why: rat ? clean(rat[1]) : alt?.why ?? '' };
  });
  return { id, theme: clean(sec.heading.replace(/^#+\s*/, '')), options, vignettes };
}

/** Numbered MCQs: "#### Question N" blocks with options; answers in a later "MCQ Answers" section. */
export function parseMcqSet(questionsSec, answersSec, idBase) {
  const ans = new Map(blocks(answersSec?.body ?? '', /^####\s*Question\s+(\d+)/).map((b) => {
    const t = b.lines.join('\n');
    const m = t.match(/Correct Answer:?\*{0,2}:?\s*\*{0,2}\s*([A-Z])\b/i);
    const ex = t.match(/(?:Detailed|Comprehensive)?\s*Explanation[^:]*:\*{0,2}\s*([\s\S]*)$/i);
    return [b.n, { letter: m?.[1], why: clean(ex ? ex[1] : t) }];
  }));
  return blocks(questionsSec.body, /^####\s*Question\s+(\d+)/).map((b) => {
    const t = b.lines.join('\n'), options = parseOptions(t);
    const stem = clean(t.split('\n').filter((l) => !/^\s*[*-]\s*\*\*[A-Z][.)]\*\*/.test(l) && !/^-{3,}$/.test(l.trim())).join('\n'));
    const a = ans.get(b.n);
    return { id: `${idBase}-Q${b.n}`, stem, options, answer: a?.letter ? L(a.letter) : -1, why: a?.why ?? '' };
  });
}

// Bracketed layout: "- [A] text" options; "**Correct Answer:** **[B] text**" or "**Correct Answers:** [B], [D]".
const bracketOpts = (t) => { const o = []; for (const l of t.split('\n')) { const m = l.match(/^\s*[-*]\s*\[([A-Z])\]\s*(.+)$/); if (m && L(m[1]) === o.length) o.push(clean(m[2])); } return o; };
const bracketAnswers = (t) => { const m = t.match(/Correct Answers?:?\*{0,2}:?\s*([^\n]+)/i); return m ? [...m[1].replace(/\([^)]*\)/g, '').matchAll(/\[([A-Z])\]/g)].map((x) => L(x[1])) : []; };
const subText = (t, head) => t.match(new RegExp(`^####\\s*${head}[^\\n]*\\n([\\s\\S]*?)(?=^####\\s|(?![\\s\\S]))`, 'm'))?.[1] ?? '';
const WORDS = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5, SIX: 6, SEVEN: 7 };

export function parseAkt(sec, id) {
  const q = subText(sec.body, 'Question');
  const stem = clean([subText(sec.body, 'Clinical Vignette').replace(/^>\s?/gm, ''), q.split('\n').filter((l) => !/^\s*[-*]\s*\[[A-Z]\]/.test(l) && !/Correct Answer|Rationale/i.test(l)).join('\n').split(/\*\*Correct Answer/i)[0]].join('\n'));
  const options = bracketOpts(q), a = bracketAnswers(q);
  const why = clean(q.match(/Rationale[^:]*:\*{0,2}\s*([\s\S]*)$/i)?.[1] ?? '');
  return { id, stem, options, answer: a.length === 1 ? a[0] : -1, why };
}

export function parseBracketKfp(sec, id) {
  const stem = clean(subText(sec.body, 'Clinical Stem').replace(/^>\s?/gm, ''));
  const questions = blocks(sec.body, /^####\s*Question\s+(\d+(?:\.\d+)?)/).map((b) => {
    const t = b.lines.join('\n').replace(/^>\s?/gm, '');
    const pre = t.split(/^\s*[-*]\s*\[A\]/m)[0];
    const lim = pre.match(/Select\s+(?:UP TO\s+)?([A-Z]+|\d+)/i)?.[1]?.toUpperCase();
    const max = lim ? (WORDS[lim] ?? Number(lim)) : 1;
    return { q: clean(pre), options: bracketOpts(t), max: max || 1, answers: bracketAnswers(t), why: clean(t.match(/Rationale[^:]*:\*{0,2}\s*([\s\S]*)$/i)?.[1] ?? '') };
  });
  return { id, title: clean(sec.heading.replace(/^#+\s*/, '').replace(/^KFP\s*\d+:\s*/i, '')), stem, questions };
}

export function sectionsOf(md) {
  const body = md.includes('\nContent:') ? md.slice(md.indexOf('\nContent:') + 9) : md;
  const out = []; let cur = null;
  for (const line of body.split('\n')) {
    if (/^#{1,3}\s(?!#)/.test(line)) { cur = { heading: line, body: '' }; out.push(cur); }
    else if (cur) cur.body += line + '\n';
  }
  return out;
}

const tagOf = (h) => h.replace(/^#+\s*/, '').replace(/^Part \d+:\s*/i, '').split(':')[0].replace(/[^A-Za-z0-9]+/g, '-').slice(0, 40).replace(/-$/, '');

export function splitSets(root, { write = false } = {}) {
  const base = resolve(root, DRAFTS), raw = join(base, 'raw'), reportPath = join(base, 'converted/exam/report.json');
  const report = existsSync(reportPath) ? JSON.parse(readFileSync(reportPath, 'utf8')) : { items: [], skipped: [] };
  const done = new Set(report.items.map((i) => i.source));
  // Replies already handled by split-exam-drafts.mjs (copied under exam/) are skipped here.
  const handled = new Set(readdirSync(join(base, 'exam'), { recursive: true }).map((f) => String(f).match(/msg-(\d+)/)?.[1]).filter(Boolean));
  const seen = new Map();
  for (const i of report.items) { const p = resolve(base, i.file); if (existsSync(p)) { const it = JSON.parse(readFileSync(p, 'utf8')); seen.set(`${i.type}:${norm(it.stem ?? it.vignettes?.[0]?.stem ?? it.brief ?? '').slice(0, 120)}`, i.id); } }
  const added = [];
  for (const name of readdirSync(raw).sort()) {
    const msg = name.match(/message-(\d+)/)?.[1]; if (!msg) continue;
    const source = `raw/${name}`; if (done.has(source) || handled.has(msg)) continue;
    const secs = sectionsOf(readFileSync(join(raw, name), 'utf8'));
    const items = [];
    secs.forEach((s, k) => {
      // "#### MCQ N: title" blocks with bracketed options.
      for (const b of blocks(s.body, /^####\s*MCQ\s+(\d+)\b/)) {
        const t = b.lines.join('\n'), options = bracketOpts(t), a = bracketAnswers(t);
        if (options.length < 2) continue;
        const stem = clean(t.split(/^\s*[-*]\s*\[A\]/m)[0]);
        items.push(['mcq', { id: `REC-${msg}-MCQ-${b.n}`, stem, options, answer: a.length === 1 ? a[0] : -1, why: clean(t.match(/(?:Explanation|Rationale)[^:]*:\*{0,2}\s*([\s\S]*)$/i)?.[1] ?? '') }]);
      }
      const num = s.heading.match(/(AKT Question|KFP)\s*(\d+)/i);
      if (num && /^\s*[-*]\s*\[A\]/m.test(s.body)) {
        const kind = /KFP/i.test(num[1]) ? 'kfp' : 'mcq';
        items.push([kind, kind === 'kfp' ? parseBracketKfp(s, `REC-${msg}-KFP-${num[2]}`) : parseAkt(s, `REC-${msg}-AKT-${num[2]}`)]);
        return;
      }
      if ((/#####\s*Case\s+\d+/.test(s.body) || /^\s*\d+\.\s+\*\*Case \d+/m.test(s.body)) && parseOptions(s.body).length >= 2) items.push(['emq', parseEmqSet(s, `REC-${msg}-EMQ-${tagOf(s.heading)}`, /Answer Key/i.test(secs[k + 1]?.heading ?? '') ? secs[k + 1] : null)]);
      else if (/^####\s*Question\s+\d+/m.test(s.body) && !/Answers?/i.test(s.heading) && parseOptions(s.body).length >= 2) {
        const ansSec = secs.slice(k + 1).find((x) => /MCQ Answers|Answers? & /i.test(x.heading));
        for (const q of parseMcqSet(s, ansSec, `REC-${msg}-MCQ`)) items.push(['mcq', q]);
      }
    });
    for (const [type, item] of items) {
      const problems = validateItem(type, item);
      const key = `${type}:${norm(item.stem || item.vignettes?.[0]?.stem || item.title || item.id).slice(0, 120)}`;
      if (seen.has(key)) problems.push(`Duplicate of ${seen.get(key)}.`); else seen.set(key, item.id);
      const file = `converted/exam/${type}/${item.id}.json`, path = resolve(base, file);
      if (report.items.some((i) => i.id === item.id)) continue;
      const entry = { id: item.id, type, source, file, title: item.theme ?? item.title ?? item.stem.slice(0, 80), problems };
      report.items.push(entry); added.push(entry);
      if (write && !existsSync(path)) { mkdirSync(resolve(base, 'converted/exam', type), { recursive: true }); writeFileSync(path, JSON.stringify(item, null, 1), { flag: 'wx' }); }
    }
  }
  if (write) writeFileSync(reportPath, JSON.stringify(report, null, 1));
  return added;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const write = process.argv.includes('--write');
  const a = splitSets(process.cwd(), { write });
  const by = {}; for (const i of a) { const k = `${i.type}:${i.problems.length ? 'needsEdit' : 'ok'}`; by[k] = (by[k] ?? 0) + 1; }
  console.log(JSON.stringify({ mode: write ? 'write' : 'dry-run', added: a.length, by, problems: a.filter((i) => i.problems.length).map((i) => [i.id, i.problems.slice(0, 2)]) }, null, 1));
}
