// Deterministic conversion of recovered chat text drafts into atlas sheet JSON.
// Copies the draft's own words only; absent sections get a visible marker and are listed, never filled.
import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const MISSING = 'To be completed — not in recovered draft';
const DRAFTS = 'drafts/chat-extracts';
const norm = (s) => s.toLowerCase().replace(/\\\(|\\\)/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const clean = (s) => s.replace(/^\s*(?:[*+-]|\d+\.)\s+/, '').replace(/\*\*/g, '').trim();

/** Split a draft into labelled nodes: "#### n. Heading" sections and top-level "* **Label:** text" bullets. */
export function parseDraft(md) {
  const lines = md.split('\n'), nodes = [];
  const titleIdx = lines.findIndex((l) => /^#{2,5}\s/.test(l));
  const heading = titleIdx >= 0 ? lines[titleIdx].replace(/^#+\s*/, '') : '';
  let cur = null, inHeading = false;
  for (const raw of lines.slice(titleIdx + 1)) {
    if (/^\s*(---+|\*\*\*)\s*$/.test(raw) || !raw.trim()) continue;
    const h = raw.match(/^#{3,6}\s*(?:\d+\.\s*)?(.+)$/);
    if (h) { cur = { label: h[1].replace(/\*\*/g, '').trim(), text: '', children: [] }; nodes.push(cur); inHeading = true; continue; }
    const top = raw.match(/^[*-]\s+\*\*([^*]+?):?\*\*:?\s*(.*)$/);
    if (top && !inHeading) { cur = { label: top[1].trim(), text: top[2].trim(), children: [] }; nodes.push(cur); continue; }
    const line = clean(raw);
    if (!line) continue;
    if (!cur) { cur = { label: 'Overview', text: '', children: [] }; nodes.push(cur); }
    const m = line.match(/^([^:]{1,60}):\s*(.+)$/);
    cur.children.push(m ? { label: m[1].trim(), text: m[2].trim() } : { label: '', text: line });
  }
  return { heading, nodes };
}

/** "P1113 (#1293) — Title" → { display, catalogue, title } */
export function parseHeading(heading) {
  const m = heading.match(/([PC])(\d+)\s*(?:\(#(\d+)\))?\s*[—–-]\s*(.+)$/);
  if (!m) return null;
  return { kind: m[1], display: Number(m[2]), catalogue: m[3] ? Number(m[3]) : null, title: m[4].replace(/\*\*/g, '').replace(/^["“]|["”]$/g, '').trim() };
}

export function titlesMatch(a, b) {
  const A = new Set(norm(a).split(' ').filter((w) => w.length > 2)), B = new Set(norm(b).split(' ').filter((w) => w.length > 2));
  if (!A.size || !B.size) return norm(a) === norm(b);
  const shared = [...A].filter((w) => B.has(w)).length;
  return shared / Math.min(A.size, B.size) >= 0.6;
}

const PRES_RULES = [
  ['call000', /\b000\b|transfer criteria/i], ['triage', /triage|abcde|unstable/i], ['synonyms', /synonym|eponym|alternative name/i],
  ['discriminators', /discriminat/i], ['systems', /systems? review/i], ['history', /socrates|history|mnemonic/i],
  ['differentials', /differential|not.to.be.missed|masquerade/i], ['examination', /exam/i],
  ['investigations', /investigat|workup|imaging|diagnos|threshold|classification/i], ['riskFactors', /risk factor/i],
  ['drugs', /pharmaco|prescrib|medicine|medication|drug/i], ['management', /manage|treatment|intervention/i],
  ['gpDomains', /gp domain|longitudinal|care plan|immunis|screening|mbs|prevent/i], ['safetyNet', /safety/i],
  ['patientEducation', /education|teach.back|counsel/i], ['followUp', /follow/i], ['referral', /refer/i],
  ['references', /reference|source/i], ['objectives', /focus|framework|overview|domain|category|standard|role/i],
];
const COND_RULES = [
  ['synonyms', /synonym|eponym|alternative name/i], ['system', /^domain$|^category$/i], ['definition', /definition|overview/i],
  ['epidemiology', /epidemiolog|incidence|prevalence/i], ['pathophysiology', /patho/i], ['causes', /cause|aetiolog|etiolog|risk factor/i],
  ['redFlags', /red flag/i], ['history', /history|presentation|symptom/i], ['examination', /exam|sign/i],
  ['differentials', /differential/i], ['investigations', /investigat|workup|imaging|diagnos/i],
  ['drugs', /pharmaco|prescrib|medicine|medication|drug/i], ['management', /manage|treatment|intervention/i],
  ['complications', /complication|prognos/i], ['referral', /refer/i], ['followUp', /follow|monitor/i],
  ['gpDomains', /gp domain|care plan|immunis|screening|mbs/i], ['patientEducation', /education|counsel|safety/i],
  ['references', /reference|source/i],
];
function group(nodes, rules) {
  const out = {};
  for (const n of nodes) { const hit = rules.find(([, re]) => re.test(n.label)); (out[hit ? hit[0] : 'other'] ||= []).push(n); }
  return out;
}
const lines = (ns = []) => ns.flatMap((n) => [n.text ? `${n.label}: ${n.text}` : '', ...n.children.map((c) => (c.label ? `${c.label}: ${c.text}` : c.text))]).filter(Boolean);
const bodyLines = (ns = []) => ns.flatMap((n) => [n.text, ...n.children.map((c) => (c.label ? `${c.label}: ${c.text}` : c.text))]).filter(Boolean);
const rows = (ns = [], k1, k2) => ns.flatMap((n) => (n.children.length ? n.children.map((c) => ({ [k1]: c.label || n.label, [k2]: c.text })) : n.text ? [{ [k1]: n.label, [k2]: n.text }] : []));

/** Convert one presentation draft; returns { sheet, missing }. */
export function convertPresentation(md, { number, title }) {
  const { nodes } = parseDraft(md), g = group(nodes, PRES_RULES), missing = [];
  const need = (key, value, empty) => { if (!value || (Array.isArray(value) && !value.length)) { missing.push(key); return empty; } return value; };
  const one = (key) => need(key, bodyLines(g[key]), [MISSING]);
  const diff = lines(g.differentials);
  const pick = (re) => lines((g.differentials || []).flatMap((n) => n.children.filter((c) => re.test(c.label)).map((c) => ({ label: '', text: c.text, children: [] }))));
  const common = pick(/common/i).filter((x) => !/uncommon|less/i.test(x));
  const sheet = {
    id: `p-${number}`, number, presentation: title, title, shortTitle: title.slice(0, 60),
    subtitle: bodyLines(g.synonyms)[0] || bodyLines(g.objectives)[0] || title,
    objectives: one('objectives'),
    triage: {
      abcde: need('triage', rows(g.triage, 'label', 'detail').map((r) => ({ letter: r.label[0]?.toUpperCase() || '-', ...r })), [{ letter: '-', label: 'ABCDE', detail: MISSING }]),
      call000: need('call000', bodyLines(g.call000), [MISSING]),
    },
    history: { mnemonic: 'SOCRATES', items: need('history', rows(g.history, 'label', 'question').map((r) => ({ letter: r.label[0]?.toUpperCase() || '-', ...r })), [{ letter: 'S', label: 'SOCRATES', question: MISSING }]) },
    discriminators: one('discriminators'), systemsReview: one('systems'),
    riskFactors: need('riskFactors', rows(g.riskFactors, 'group', 'detail'), [{ group: '-', detail: MISSING }]),
    examination: need('examination', rows(g.examination, 'area', 'detail'), [{ area: '-', detail: MISSING }]),
    investigations: need('investigations', rows(g.investigations, 'test', 'detail'), [{ test: '-', detail: MISSING }]),
    riskTool: { name: '', columns: [], rows: [], actions: [] },
    pathway: one('management'),
    differentials: diff.length ? { common: common.length ? common : diff, lessCommon: pick(/uncommon|less/i).length ? pick(/uncommon|less/i) : [MISSING], rare: pick(/rare/i).length ? pick(/rare/i) : [MISSING] }
      : (missing.push('differentials'), { common: [MISSING], lessCommon: [MISSING], rare: [MISSING] }),
    notToBeMissed: pick(/critical|not.to.be|must not/i),
    conditionMgmt: need('management', rows(g.management, 'condition', 'medicines').map((r) => ({ ...r, sideEffects: MISSING, contraindications: MISSING, monitoring: MISSING })), [{ condition: '-', medicines: MISSING, sideEffects: MISSING, contraindications: MISSING, monitoring: MISSING }]),
    chronicPrevention: bodyLines(g.gpDomains),
    drugs: need('drugs', rows(g.drugs, 'drug', 'dose').map((r) => ({ drug: r.drug, class: MISSING, indication: MISSING, dose: r.dose, sideEffects: MISSING, contraindications: MISSING, interactions: MISSING, monitoring: MISSING, pbs: MISSING })),
      [{ drug: '-', class: MISSING, indication: MISSING, dose: MISSING, sideEffects: MISSING, contraindications: MISSING, interactions: MISSING, monitoring: MISSING, pbs: MISSING }]),
    interactionAlerts: [], specialPopulations: [],
    patientEducation: one('patientEducation'), followUp: one('followUp'),
    referral: need('referral', rows(g.referral, 'specialist', 'when'), [{ specialist: '-', when: MISSING }]),
    takeHome: [], safetyNet: one('safetyNet'), references: one('references'),
    gpDomains: { notes: need('gpDomains', bodyLines(g.gpDomains), [MISSING]) },
    recoveredNotes: lines(g.other),
  };
  return { sheet, missing: [...new Set(missing)] };
}

/** Convert one condition draft; returns { sheet, missing }. */
export function convertCondition(md, { n, title, system }) {
  const { nodes } = parseDraft(md), g = group(nodes, COND_RULES), missing = [];
  const list = (key) => { const v = bodyLines(g[key]); if (!v.length) { missing.push(key); return [MISSING]; } return v; };
  const str = (key) => list(key).join(' ');
  const mgmt = list('management'), drugs = list('drugs');
  const long = {
    synonyms: bodyLines(g.synonyms), definition: str('definition'), epidemiology: str('epidemiology'), causes: list('causes'),
    pathophysiology: str('pathophysiology'), history: list('history'), examination: list('examination'), investigations: list('investigations'),
    differentials: list('differentials'), management: { steps: mgmt }, drugs, complications: list('complications'), referral: list('referral'),
    followUp: list('followUp'), gpDomains: { notes: list('gpDomains') }, patientEducation: list('patientEducation'),
    consultScript: (missing.push('consultScript'), MISSING), references: list('references'), recoveredNotes: lines(g.other),
  };
  const sheet = { n, title, system, short: {
    summary: long.definition, keyFeatures: long.history.slice(0, 5), redFlags: bodyLines(g.redFlags),
    diagnosis: long.investigations.slice(0, 5), firstLine: (drugs[0] === MISSING ? mgmt : drugs).slice(0, 5), refer: long.referral,
  }, long };
  return { sheet, missing: [...new Set(missing)] };
}

/** Convert every text draft; exclusive create, never overwrites. Returns the report. */
export function convertAll(root, { write = false } = {}) {
  const base = resolve(root, DRAFTS);
  const cat = new Map(JSON.parse(readFileSync(resolve(root, 'src/data/catalogue.json'), 'utf8')).map((c) => [c.n, c]));
  const numbers = JSON.parse(readFileSync(resolve(root, 'src/data/presentation-numbers.json'), 'utf8'));
  const conds = new Map(JSON.parse(readFileSync(resolve(root, 'src/data/conditions.json'), 'utf8')).map((c) => [c.n, c]));
  const report = { converted: [], needsEdit: [], skipped: [] }, seen = new Set();
  // Owner-accepted mismatches: { "pres/1388.md": "note" } — the catalogue number decides; the note is kept on the sheet.
  const ovPath = join(base, 'converted', 'overrides.json');
  const overrides = existsSync(ovPath) ? JSON.parse(readFileSync(ovPath, 'utf8')) : {};
  for (const [kind, folder] of [['pres', 'pres'], ['cond', 'cond']]) {
    const dir = join(base, folder);
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir).sort().filter((f) => f.endsWith('.md'))) {
      const n = Number(name.slice(0, 4)), md = readFileSync(join(dir, name), 'utf8'), file = `${folder}/${name}`;
      const h = parseHeading(parseDraft(md).heading);
      const override = overrides[file];
      const flag = (reason) => override && /^Heading /.test(reason) ? false : (report.needsEdit.push({ file, n, reason }), true);
      const out = join(base, 'converted', folder, `${String(n).padStart(4, '0')}.json`);
      if (existsSync(out)) { report.skipped.push({ file, reason: 'Already converted; left unchanged.' }); continue; }
      if (!h) { flag('Heading has no recognisable number and title.'); continue; }
      let res;
      if (kind === 'pres') {
        const rec = cat.get(n);
        if (!rec) { flag('Not in the presentation catalogue.'); continue; }
        if (numbers[String(n)] !== h.display) { if (flag(`Heading says P${h.display}; catalogue record is P${numbers[String(n)]}.`)) continue; }
        // Chat headings often use the clinical name; number and P identifier agreeing is enough, the title is kept as a note.
        if (!titlesMatch(h.title, rec.t) && h.catalogue !== n) { if (flag(`Heading title "${h.title}" does not match catalogue title "${rec.t}".`)) continue; }
        if (seen.has(`p:${norm(rec.t)}`)) { flag('Duplicate topic.'); continue; }
        seen.add(`p:${norm(rec.t)}`);
        res = convertPresentation(md, { number: n, title: rec.t });
      } else {
        const rec = conds.get(n);
        if (!rec || /^\d+ condition/i.test(rec.t)) { flag('Not a valid condition catalogue record.'); continue; }
        if (h.display !== n) { if (flag(`Heading says C${h.display}; file is C${n}.`)) continue; }
        if (!titlesMatch(h.title, rec.t)) { if (flag(`Heading title "${h.title}" does not match catalogue title "${rec.t}".`)) continue; }
        if (seen.has(`c:${norm(rec.t)}`)) { flag('Duplicate topic.'); continue; }
        seen.add(`c:${norm(rec.t)}`);
        res = convertCondition(md, { n, title: rec.t, system: rec.sys });
      }
      if (override) res.sheet.mismatchNote = override;
      report.converted.push({ file, out: `converted/${folder}/${String(n).padStart(4, '0')}.json`, n, missing: res.missing });
      if (write) { mkdirSync(join(base, 'converted', folder), { recursive: true }); writeFileSync(out, JSON.stringify(res.sheet, null, 1), { flag: 'wx' }); }
    }
  }
  if (write) writeFileSync(join(base, 'converted', 'report.json'), JSON.stringify(report, null, 1));
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const write = process.argv.includes('--write');
  const r = convertAll(process.cwd(), { write });
  console.log(JSON.stringify({ mode: write ? 'write' : 'dry-run', converted: r.converted.length, needsEdit: r.needsEdit.length, skipped: r.skipped.length,
    complete: r.converted.filter((c) => !c.missing.length).length, reasons: r.needsEdit.slice(0, 15) }, null, 2));
}
