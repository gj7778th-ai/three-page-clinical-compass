import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { withPresentationNumber, type Presentation } from '../src/lib/presentations';
import { assessmentPathway } from '../src/lib/assessmentPathway';
import { mixedGroup } from '../src/lib/mixedSheets';
import { usesMasterTemplate } from '../src/lib/masterTemplate';
const numbers = JSON.parse(readFileSync('src/data/presentation-numbers.json', 'utf8')) as Record<string, number>;
const rows = readdirSync('src/data/pres').filter(file => file.endsWith('.json')).sort().map(file => {
  const n = Number(file.split('.')[0]);
  const raw = JSON.parse(readFileSync(`src/data/pres/${file}`, 'utf8')) as Presentation & { n?: number };
  const p = withPresentationNumber(raw, n), path = assessmentPathway(p), mixed = mixedGroup(p);
  return { catalogue: n, display: numbers[String(n)] ?? n, title: p.presentation || p.title,
    originalNumber: raw.number ?? raw.n ?? null, numberNormalised: raw.number !== n,
    layout: mixed ? 'mixed' : usesMasterTemplate(p) ? 'clinical-master' : 'existing-specialised', group: mixed,
    goalFromSubtitle: !raw.objectives && !!p.objectives?.length,
    pathway: path.origin, pathwayRows: path.steps.length,
    absentSourceFields: ['examination', 'investigations'].filter(key => !(raw[key as 'examination' | 'investigations']?.length)),
  };
});
const byDisplay = new Map<number, number[]>();
for (const row of rows) { const ids = byDisplay.get(row.display) ?? []; ids.push(row.catalogue); byDisplay.set(row.display, ids); }
const duplicates = [...byDisplay].filter(([, ids]) => ids.length > 1);
const report = { date: '2026-12-21', scope: 'Packaged sources and effective layout assembly; saved owner bodies are checked at display time, not overwritten.',
  summary: { sheets: rows.length, identityNormalisations: rows.filter(r => r.numberNormalised).length,
    wrongStoredIdentifiers: rows.filter(r => r.originalNumber !== r.catalogue).length, duplicateDisplayNumbers: duplicates.length,
    sourcePathwayGapsFilled: rows.filter(r => r.pathway !== 'authored' && r.pathwayRows > 0).length,
    missingEffectivePathways: rows.filter(r => !r.pathwayRows).length, goalsRecoveredFromSubtitle: rows.filter(r => r.goalFromSubtitle).length },
  duplicates, sourceFieldReview: rows.filter(r => r.absentSourceFields.length),
  note: 'Absence of examination or investigations is not automatically a clinical defect: many topics are counselling, genetic, administrative or safeguarding consultations. No examination findings or tests are fabricated. Assembled assessment branches are not clinically validated decision protocols.', rows };
if (process.argv.includes('--write')) writeFileSync('docs/audits/presentation-layout-completeness-20261221.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report.summary));
if (report.summary.wrongStoredIdentifiers || duplicates.length || report.summary.missingEffectivePathways) process.exitCode = 1;