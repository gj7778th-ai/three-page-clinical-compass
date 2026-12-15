// Read-only clinical-safety PATTERN scan of every EMG sheet (not clinical verification, not clinician approval).
// Writes drafts/emergency-review/clinical-scan.json and REPORT.md. Usage: bun scripts/audit-emergency-clinical.mjs
import fs from 'node:fs';
const DIR = 'public/emergency', OUT = 'drafts/emergency-review';
const RISK = ['Cardiac arrest & collapse', 'Airway & choking', 'Anaphylaxis & allergic emergencies', 'Breathing difficulty', 'Paediatric & neonatal', 'Shock & bleeding', 'Chest pain & cardiac', 'Sepsis & serious infection', 'Seizures', 'Obstetric emergencies', 'Toxicology & overdose', 'Diabetic & metabolic', 'Stroke & neurological', 'Trauma & injuries'];
const text = (v) => JSON.stringify(v ?? '');
const neg = /\b(do not|don't|never|no|not|avoid|without|rather than|instead of|against)\b/i;

/** Pattern flags for one sheet. Each flag is a prompt for a clinician, not a finding of error. */
export function scanSheet(s) {
  const flags = [], all = text(s), f30 = text(s.first30Seconds), life = /immediate life-threatening/i.test(s.urgency ?? '');
  if (life && !/\b000\b|ambulance/i.test(f30)) flags.push('first 30 seconds do not name 000 or an ambulance');
  if (!/\b000\b|ambulance/i.test(text(s.initialNotification) + f30)) flags.push('no 000 or ambulance in the opening or first 30 seconds');
  if ((s.references ?? []).some((r) => /n\.d\.|Current version/i.test(r) || !/(19|20)\d\d/.test(r))) flags.push('undated reference');
  if (!(s.references ?? []).some((r) => /https?:\/\//.test(r))) flags.push('no linked source');
  if (/child|infant|toddler|baby|paediatric/i.test(s.title) && /30:2|30 (chest )?compressions/.test(all) && !/15:2|15 compressions/.test(all)) flags.push('paediatric sheet gives 30:2 only');
  for (const m of s.medications ?? []) {
    const row = text([m.adult, m.child]), name = String(m.drug ?? '');
    if (/adrenaline/i.test(name) && /intramuscular|\bIM\b/.test(row) && !/1 mg\/mL|autoinjector/.test(row)) flags.push('intramuscular adrenaline row without 1 mg/mL concentration');
    if (/\/kg/.test(String(m.child ?? '')) && !/max|no fixed/i.test(String(m.child))) flags.push(`child weight-based dose without a stated maximum: ${name}`);
    if (!/\d/.test(String(m.adult ?? ''))) flags.push(`adult dose has no number: ${name}`);
  }
  for (const part of text({ ...s, criticalErrors: null }).split(/(?<=[.;:])\s+|","/)) if (/abdominal thrust|heimlich/i.test(part) && !neg.test(part)) flags.push('abdominal thrusts mentioned without a prohibition');
  if (life && !/delay/i.test(text(s.investigations))) flags.push('investigations do not say tests must not delay treatment or transfer');
  if (!/ambulance|hospital|emergency department|retrieval|000|transfer|admit/i.test(text(s.disposition))) flags.push('disposition names no ambulance, hospital, transfer or retrieval');
  if (!Array.isArray(s.primarySurvey) || !['A', 'B', 'C', 'D', 'E'].every((l) => new RegExp(`(^|[^A-Za-z])${l}([^A-Za-z]|$)`).test(s.primarySurvey.map((r) => r.step).join(' | ')))) flags.push('primary survey lacks an A–E row');
  return [...new Set(flags)];
}

if (import.meta.main) {
  const idx = JSON.parse(fs.readFileSync(`${DIR}/index.json`, 'utf8'));
  const rows = idx.map((e) => { const s = JSON.parse(fs.readFileSync(`${DIR}/${e.id}.json`, 'utf8')); return { id: e.id, title: e.title, category: e.category, format: Number(e.id.slice(4)) > 50 ? 'concise' : 'full', status: s.sourceCheck ? `AI source comparison ${s.sourceCheck.date}` : 'pattern scan only', review: s.review, flags: scanSheet(s) }; });
  const rank = (c) => { const i = RISK.indexOf(c); return i < 0 ? RISK.length : i; };
  rows.sort((a, b) => rank(a.category) - rank(b.category) || a.id.localeCompare(b.id));
  const byFlag = {}; for (const r of rows) for (const f of r.flags) { const k = f.replace(/: .*/, ''); (byFlag[k] ??= []).push(r.id); }
  const summary = { sheets: rows.length, aiSourceCompared: rows.filter((r) => r.status !== 'pattern scan only').length, patternScanOnly: rows.filter((r) => r.status === 'pattern scan only').length, clinicianApproved: 0, sheetsWithFlags: rows.filter((r) => r.flags.length).length, byFlag: Object.fromEntries(Object.entries(byFlag).map(([k, v]) => [k, v.length])) };
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(`${OUT}/clinical-scan.json`, JSON.stringify({ note: 'Pattern scan only. A flag is a prompt for clinician review, not a confirmed error; no flag does not mean the sheet is clinically correct.', summary, byFlag, sheets: rows }, null, 1));
  const log = JSON.parse(fs.readFileSync(`${OUT}/changes-20261215.json`, 'utf8'));
  const md = [`# Emergencies in Primary Care — clinical review batch, ${log.checked}`, '',
    '**Status: AI comparison against published sources. Not clinician approved.** Every sheet keeps the internal review record "AI-drafted, unreviewed". The structural audit (drafts/emergency-audit.json) only checks that sections exist.', '',
    `- Sheets in Part 2: ${summary.sheets}`, `- Compared field-by-field with a source and corrected: ${summary.aiSourceCompared}`, `- Minor wording fix only (explicit call 000), no source comparison: ${log.sheetsChanged.length - summary.aiSourceCompared}`, `- Pattern scan only: ${summary.patternScanOnly}`, '- Approved by a clinician: 0', `- Individual corrections logged: ${log.changes.length}`, '',
    '## Sources read', ...Object.values(log.sources).map((s) => `- ${s.org}. ${s.title}. ${s.version}. ${s.url}`), '',
    '## Corrections (before → after)',
    ...log.sheetsChanged.flatMap((id) => [``, `### ${id}`, ...log.changes.filter((c) => c.id === id && c.field !== 'sourceCheck').map((c) => `- **${c.field}** — ${c.reason}\n  - Before: ${c.before == null ? '(none)' : typeof c.before === 'string' ? c.before : JSON.stringify(c.before)}\n  - After: ${typeof c.after === 'string' ? c.after : JSON.stringify(c.after)}${c.sources.length ? `\n  - Source: ${c.sources.join(' ; ')}` : ''}`)]), '',
    '## Remaining uncertainties', ...log.uncertain.map((u) => `- ${u}`), '',
    '## Pattern scan of all sheets (prompts for review, not confirmed errors)', ...Object.entries(byFlag).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => `- ${k}: ${v.length} — ${v.map((x) => x.slice(4)).join(' ')}`), ''].join('\n');
  fs.writeFileSync(`${OUT}/REPORT.md`, md);
  console.log(JSON.stringify(summary, null, 1));
}
