// Read-only audit (owner 26 Dec 2026): how well each station's own wording fills the standard Patient Summary rows.
//   bun scripts/audit-patient-summaries.ts            prints counts
//   bun scripts/audit-patient-summaries.ts --write    also writes docs/audits/patient-summary-audit.md
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { SUMMARY_LABELS, hasPatient, statedCount, summaryRows } from '../src/lib/patientSummary';
import { diagnosisTerms } from '../src/lib/concealDiagnosis';

type Row = { id: string; title: string; text: string };
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const str = (v: unknown) => (typeof v === 'string' ? v : Array.isArray(v) ? v.filter((x) => typeof x === 'string').join('\n') : '');
function chunks(fmt: string): Row[] {
  const dir = 'exam-bank/exam-studio';
  const out: Row[] = [];
  for (const f of readdirSync(dir).filter((n) => new RegExp(`^${fmt}-\\d+\\.json$`).test(n))) {
    const data = read(`${dir}/${f}`); const items = Array.isArray(data) ? data : data.items ?? [];
    for (const it of items) out.push({ id: String(it.sid ?? it.id), title: str(it.title), text: str(it.scenario ?? it.brief) });
  }
  const orig = `exam-bank/studio-original/${fmt}.json`;
  if (existsSync(orig)) for (const it of read(orig)) out.push({ id: String(it.id), title: str(it.title), text: str(it.brief ?? it.scenario) });
  return out;
}
function caseBank(bank: string): Row[] {
  const dir = `exam-bank/exam-studio/${bank}`;
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((n) => n.endsWith('.json') && n !== 'index.json').flatMap((f) => { const c = read(`${dir}/${f}`); return c && c.tasks ? [{ id: String(c.id ?? f), title: str(c.title), text: [c.context, c.patient, c.complaint].filter(Boolean).join('\n') }] : []; });
}
function ccfp(format: 'soo' | 'samp'): Row[] {
  const seen = new Set<string>(); const out: Row[] = [];
  for (const f of ['ccfp-practice.json', 'soo-samp-practice.json', 'ccfp-additional.json']) for (const it of read(`exam-bank/exam-studio/${f}`).items) {
    if (it.format !== format || seen.has(it.scenario)) continue; seen.add(it.scenario); out.push({ id: it.id, title: str(it.title), text: str(it.scenario) });
  }
  return out;
}
export function patientSummaryAudit() {
  const banks: Record<string, Row[]> = { CCE: chunks('cce'), OSCE: chunks('osce'), StAMPS: chunks('stamps'), CBD: caseBank('cbd'), PESCI: caseBank('pesci'), SOO: ccfp('soo'), SAMP: ccfp('samp') };
  return Object.fromEntries(Object.entries(banks).map(([name, rows]) => {
    const filled = Object.fromEntries(SUMMARY_LABELS.map((l) => [l, 0])) as Record<string, number>;
    const thin: string[] = [], noPatient: string[] = [], leaks: string[] = [], repeats: string[] = [];
    for (const r of rows) {
      if (!hasPatient(r.text)) { noPatient.push(r.id); continue; }
      const plain = summaryRows(r.text);
      plain.forEach((x) => { if (x.stated) filled[x.label]!++; });
      if (statedCount(plain) <= 2) thin.push(r.id);
      const lines = plain.filter((x) => x.stated && x.label !== 'Patient' && x.label !== 'Setting').flatMap((x) => x.value.split('\n'));
      if (new Set(lines).size !== lines.length) repeats.push(r.id);
      const shown = summaryRows(r.text, r.title).filter((x) => x.stated).map((x) => x.value).join(' ').toLowerCase();
      if (diagnosisTerms(r.title).some((t) => new RegExp(`(?<![a-z])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z])`).test(shown))) leaks.push(r.id);
    }
    return [name, { stations: rows.length, withPatient: rows.length - noPatient.length, filled, thin, noPatient, leaks, repeats }];
  }));
}
if (import.meta.main) {
  const audit = patientSummaryAudit();
  for (const [name, a] of Object.entries(audit)) console.log(name, JSON.stringify({ stations: a.stations, withPatient: a.withPatient, thin: a.thin.length, noPatient: a.noPatient.length, leaks: a.leaks.length, repeats: a.repeats.length, filled: a.filled }));
  if (process.argv.includes('--write')) {
    const md = ['# Patient Summary audit', '', 'Read-only report. Each station\'s own wording is sorted into the standard rows; nothing is added. "Thin" means two rows or fewer are filled. "No patient" stations show no Patient Summary tab.', '',
      ...Object.entries(audit).flatMap(([name, a]) => [`## ${name}`, '', `Stations: ${a.stations} · with a patient: ${a.withPatient} · thin: ${a.thin.length} · no patient: ${a.noPatient.length} · title word left on the candidate's summary: ${a.leaks.length} · repeated sentence: ${a.repeats.length}`, '',
        '| Row | Stations with this row filled |', '| --- | --- |', ...SUMMARY_LABELS.map((l) => `| ${l} | ${a.filled[l]} |`), '',
        `Thin summaries: ${a.thin.join(', ') || 'none'}`, '', `No patient: ${a.noPatient.join(', ') || 'none'}`, '', `Title word still visible: ${a.leaks.join(', ') || 'none'}`, ''])].join('\n');
    writeFileSync('docs/audits/patient-summary-audit.md', md);
  }
}
