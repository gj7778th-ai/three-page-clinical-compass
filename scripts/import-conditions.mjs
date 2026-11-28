import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync, unlinkSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import { syncSheetAssets } from './sheet-assets.mjs';

const text = z.string().trim().min(1);
const filled = z.any().refine((v) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0), 'must not be empty');
const longKeys = ['definition', 'epidemiology', 'causes', 'pathophysiology', 'history', 'examination', 'investigations',
  'differentials', 'management', 'drugs', 'complications', 'referral', 'followUp', 'gpDomains', 'patientEducation', 'consultScript'];
// Mirrors the shape every packaged condition sheet already uses; extra sections pass through untouched.
const conditionSchema = z.object({
  n: z.number().int().positive(), title: text, system: text,
  short: z.object({ summary: text, keyFeatures: z.array(text).min(1), redFlags: z.array(text), diagnosis: z.array(text).min(1),
    firstLine: z.array(text).min(1), refer: filled }).passthrough(),
  long: z.object({ ...Object.fromEntries(longKeys.map((k) => [k, filled])), references: z.array(text).min(1) }).passthrough(),
  mc: z.record(z.string(), z.any()).optional(),
  questions: z.array(z.record(z.string(), z.any())).optional(),
}).passthrough();

/** Validate the whole batch before any write; the condition catalogue number and title are authoritative. */
export function inspectConditionImport(root, directory) {
  const catalogue = JSON.parse(readFileSync(resolve(root, 'src/data/conditions.json'), 'utf8'));
  const expected = new Map(catalogue.map((item) => [item.n, item]));
  const errors = [], accepted = [], skipped = [], ids = new Set();
  const normalize = (value) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  for (const name of readdirSync(directory).sort().filter((file) => file.endsWith('.json'))) {
    try {
      const bytes = readFileSync(resolve(directory, name));
      if (bytes.length > 2 * 1024 * 1024) throw new Error('Sheet exceeds the 2 MiB import limit.');
      const doc = JSON.parse(bytes.toString('utf8'));
      const id = doc.n;
      if (!Number.isSafeInteger(id) || !expected.has(id)) throw new Error('n must be an existing condition catalogue number.');
      const canonical = expected.get(id);
      if (typeof doc.title !== 'string' || normalize(doc.title) !== normalize(canonical.t)) throw new Error(`title must match catalogue title: ${canonical.t}`);
      if (ids.has(id)) throw new Error(`Duplicate condition number ${id} in this batch.`);
      ids.add(id);
      const filename = `${String(id).padStart(4, '0')}.json`;
      if (existsSync(resolve(root, 'src/data/cond', filename))) {
        skipped.push({ file: name, id, reason: 'Existing sheet preserved.' });
        continue;
      }
      const result = conditionSchema.safeParse(doc);
      if (!result.success) throw new Error(result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; '));
      if (/\b(?:TODO|TBD|lorem ipsum)\b|\[insert\b/i.test(JSON.stringify(doc))) throw new Error('Unfinished placeholder text is not importable.');
      accepted.push({ file: name, id, filename, bytes });
    } catch (error) { errors.push({ file: name, error: error instanceof Error ? error.message : String(error) }); }
  }
  if (accepted.length + skipped.length + errors.length === 0) errors.push({ file: basename(directory), error: 'No JSON sheets found.' });
  return { accepted, skipped, errors };
}

export function applyConditionImport(root, report) {
  if (report.errors.length) throw new Error('Import blocked: correct every validation error first.');
  const written = [];
  try {
    mkdirSync(resolve(root, 'src/data/cond'), { recursive: true });
    for (const item of report.accepted) {
      const target = resolve(root, 'src/data/cond', item.filename);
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
    if (!directory || args.some((arg) => arg.startsWith('--') && arg !== '--write')) throw new Error('Usage: bun scripts/import-conditions.mjs <external-folder> [--write]');
    const root = process.cwd();
    const report = inspectConditionImport(root, resolve(directory));
    console.log(JSON.stringify({ mode: args.includes('--write') ? 'write' : 'dry-run',
      accepted: report.accepted.map(({ file, id }) => ({ file, id })), skipped: report.skipped, errors: report.errors }, null, 2));
    if (report.errors.length) process.exitCode = 1;
    else if (args.includes('--write')) {
      const count = applyConditionImport(root, report);
      syncSheetAssets(root);
      console.log(`Imported ${count} externally authored condition sheets; numbers and original bytes preserved. Clinical review is still required.`);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
