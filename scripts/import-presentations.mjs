import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync, unlinkSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import { syncSheetAssets } from './sheet-assets.mjs';

const text = z.string().trim().min(1);
const list = z.array(text);
const rows = (fields) => z.array(z.object(Object.fromEntries(fields.map((field) => [field, text]))).passthrough());
// Validate the format consumed by the existing reader, not an invented alternate format.
const sheetSchema = z.object({
  id: text, number: z.number().int().positive(), presentation: text, title: text,
  shortTitle: text, subtitle: text, objectives: list.min(1),
  triage: z.object({ abcde: rows(['letter', 'label', 'detail']), call000: list }),
  history: z.object({ mnemonic: text, items: rows(['letter', 'label', 'question']) }),
  riskFactors: rows(['group', 'detail']), examination: rows(['area', 'detail']),
  investigations: rows(['test', 'detail']),
  riskTool: z.object({ name: z.string(), columns: list, rows: z.array(z.array(z.string())), actions: rows(['band', 'action']) }),
  pathway: list, differentials: z.object({ common: list, lessCommon: list, rare: list }),
  conditionMgmt: rows(['condition', 'medicines', 'sideEffects', 'contraindications', 'monitoring']),
  chronicPrevention: list,
  drugs: rows(['drug', 'class', 'indication', 'dose', 'sideEffects', 'contraindications', 'interactions', 'monitoring', 'pbs']),
  interactionAlerts: list, specialPopulations: rows(['group', 'advice']), patientEducation: list,
  followUp: list, referral: rows(['specialist', 'when']), takeHome: list, safetyNet: list.min(1), references: list.min(1),
}).passthrough();

/** Validate the whole batch before any write; a catalogue ID always wins over file naming. */
export function inspectImport(root, directory) {
  const catalogue = JSON.parse(readFileSync(resolve(root, 'src/data/catalogue.json'), 'utf8'));
  const expected = new Map(catalogue.map((item) => [item.n, item.t]));
  const numbers = JSON.parse(readFileSync(resolve(root, 'src/data/presentation-numbers.json'), 'utf8'));
  const errors = [], accepted = [], skipped = [], ids = new Set(), titles = new Set();
  const normalize = (value) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  for (const name of readdirSync(directory).sort().filter((file) => file.endsWith('.json'))) {
    try {
      const bytes = readFileSync(resolve(directory, name));
      if (bytes.length > 2 * 1024 * 1024) throw new Error('Sheet exceeds the 2 MiB import limit.');
      const doc = JSON.parse(bytes.toString('utf8'));
      const id = doc.number;
      if (!Number.isSafeInteger(id) || !expected.has(id)) throw new Error('number must be an existing catalogue ID, not a P display number.');
      if (!Number.isSafeInteger(numbers[String(id)])) throw new Error('No stable P identifier exists for this catalogue record.');
      const canonical = expected.get(id);
      if (typeof doc.presentation !== 'string' || normalize(doc.presentation) !== normalize(canonical)) throw new Error(`presentation must match catalogue title: ${canonical}`);
      if (ids.has(id)) throw new Error(`Duplicate catalogue ID ${id} in this batch.`);
      ids.add(id);
      const title = normalize(doc.presentation);
      if (titles.has(title)) throw new Error('Duplicate presentation title in this batch; use a canonical record.');
      titles.add(title);
      const filename = `${String(id).padStart(4, '0')}.json`;
      if (['pres', 'cardio'].some((folder) => existsSync(resolve(root, 'src/data', folder, filename)))) {
        skipped.push({ file: name, id, reason: 'Existing sheet preserved.' });
        continue;
      }
      const result = sheetSchema.safeParse(doc);
      if (!result.success) throw new Error(result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; '));
      if (/\b(?:TODO|TBD|lorem ipsum)\b|\[insert\b/i.test(JSON.stringify(doc))) throw new Error('Unfinished placeholder text is not importable.');
      accepted.push({ file: name, id, filename, bytes });
    } catch (error) { errors.push({ file: name, error: error instanceof Error ? error.message : String(error) }); }
  }
  if (accepted.length + skipped.length + errors.length === 0) errors.push({ file: basename(directory), error: 'No JSON sheets found.' });
  return { accepted, skipped, errors };
}

export function applyImport(root, report) {
  if (report.errors.length) throw new Error('Import blocked: correct every validation error first.');
  const written = [];
  try {
    mkdirSync(resolve(root, 'src/data/pres'), { recursive: true });
    for (const item of report.accepted) {
      const target = resolve(root, 'src/data/pres', item.filename);
      // Exclusive creation also protects against a file added after the dry run.
      writeFileSync(target, item.bytes, { flag: 'wx' });
      written.push(target);
    }
  } catch (error) {
    for (const target of written) unlinkSync(target);
    throw error;
  }
  return written.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const args = process.argv.slice(2);
    const directory = args.find((arg) => !arg.startsWith('--'));
    if (!directory || args.some((arg) => arg.startsWith('--') && arg !== '--write')) throw new Error('Usage: bun scripts/import-presentations.mjs <external-folder> [--write]');
    const root = process.cwd();
    const report = inspectImport(root, resolve(directory));
    console.log(JSON.stringify({ mode: args.includes('--write') ? 'write' : 'dry-run',
      accepted: report.accepted.map(({ file, id }) => ({ file, id })), skipped: report.skipped, errors: report.errors }, null, 2));
    if (report.errors.length) process.exitCode = 1;
    else if (args.includes('--write')) {
      const count = applyImport(root, report);
      syncSheetAssets(root);
      console.log(`Imported ${count} externally authored sheets; identifiers and original bytes preserved. Clinical review is still required.`);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}