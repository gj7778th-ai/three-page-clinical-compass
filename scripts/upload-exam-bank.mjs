#!/usr/bin/env node
/** Copies the subscriber exam files (exam-bank/exam-studio, exam-bank/studio-original, minus the public counts and exhibits)
 *  into the private exam-bank store, unchanged. Re-run after any script rewrites those files. Reads the backend address
 *  and server key from the environment; prints neither. `--check` only compares. */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { privateExamFiles, syncExamPublic } from './exam-bank-assets.mjs';

const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error('Backend address or server key missing from the environment.'); process.exit(1); }
const sb = createClient(url, key, { auth: { persistSession: false } });
const bucket = sb.storage.from('exam-bank');
const check = process.argv.includes('--check');
syncExamPublic();
const files = privateExamFiles('exam-bank');
const md5 = (b) => createHash('md5').update(b).digest('hex');

async function listAll(prefix = '') {
  const out = new Map();
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await bucket.list(prefix, { limit: 1000, offset });
    if (error) throw new Error(error.message);
    for (const row of data) {
      const path = prefix ? `${prefix}/${row.name}` : row.name;
      if (row.id === null) for (const [k, v] of await listAll(path)) out.set(k, v);
      else out.set(path, String(row.metadata?.eTag ?? '').replace(/"/g, ''));
    }
    if (data.length < 1000) break;
  }
  return out;
}

const stored = await listAll();
const todo = files.filter((f) => stored.get(f) !== md5(readFileSync(`exam-bank/${f}`)));
const stale = [...stored.keys()].filter((p) => !files.includes(p));
console.log(`${files.length} files; ${todo.length} to upload; ${stale.length} stored files no longer in the project`);
if (check) process.exit(todo.length || stale.length ? 1 : 0);
let failed = 0;
const queue = [...todo];
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let f; (f = queue.shift()); ) {
    const body = readFileSync(`exam-bank/${f}`);
    let err = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const { error } = await bucket.upload(f, body, { upsert: true, contentType: f.endsWith('.json') ? 'application/json' : 'application/octet-stream', cacheControl: '300' });
      err = error; if (!error) break;
    }
    if (err) { failed++; console.error(`failed: ${f}: ${err.message}`); }
  }
}));
if (stale.length) { const { error } = await bucket.remove(stale); if (error) { failed++; console.error(`could not remove old files: ${error.message}`); } }
console.log(failed ? `${failed} problems` : 'exam-bank store matches the project files');
process.exit(failed ? 1 : 0);
