// DEVELOPMENT ONLY (owner 25–26 Dec 2026). SAMP cases are one scenario with four questions.
// Cases that already hold four questions in their source need nothing. A case with one question gets three more,
// written here at development time, gated, and stored per case; the published app makes no AI calls.
//   bun scripts/build-ccfp-samp4.mjs --check                 counts only
//   bun scripts/build-ccfp-samp4.mjs --write 50 --out DIR    write up to 50 missing cases into DIR (exclusive create)
//   bun scripts/build-ccfp-samp4.mjs --merge --out DIR       gate every stored case and build exam-bank/exam-studio/ccfp-samp4.json
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const MODEL = 'openai/gpt-6.1-terra';
export const STORE = 'drafts/ai-generated/exam/samp4';
export const PUBLIC_FILE = 'exam-bank/exam-studio/ccfp-samp4.json';
const BANKS = ['exam-bank/exam-studio/ccfp-practice.json', 'exam-bank/exam-studio/soo-samp-practice.json', 'exam-bank/exam-studio/ccfp-additional.json'];
const words = (t) => String(t ?? '').trim().split(/\s+/).filter(Boolean).length;
const norm = (t) => String(t ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Same de-duplication as mergeCcfpBanks, then grouped into cases as src/lib/sampCases.ts does. */
export function sampCases() {
  const seenIds = new Set(), seenSources = new Set(), cases = new Map();
  for (const file of BANKS) for (const item of JSON.parse(readFileSync(file, 'utf8')).items) {
    if (item.format !== 'samp') continue;
    const source = `${item.format}:${item.source.format}:${item.source.sid}:${item.source.part ?? 0}`;
    if (seenIds.has(item.id) || seenSources.has(source)) continue;
    seenIds.add(item.id); seenSources.add(source);
    const key = item.source.format === 'stamps' ? `stamps:${item.source.sid}` : item.id;
    if (cases.has(key)) cases.get(key).questions.push(item); else cases.set(key, { id: item.id, scenario: item.scenario, title: item.title, questions: [item] });
  }
  return [...cases.values()];
}

/** Gate for one written question; returns the reason it fails, or null. */
export function questionFault(q, earlierTasks = []) {
  if (!q || typeof q.task !== 'string' || words(q.task) < 6 || words(q.task) > 60) return 'task length';
  if (earlierTasks.some((t) => norm(t) === norm(q.task))) return 'repeats an earlier task';
  if (!Array.isArray(q.options) || q.options.length < 6 || q.options.length > 14) return 'option count';
  if (q.options.some((o) => typeof o !== 'string' || !o.trim() || o.length > 110)) return 'option length';
  if (new Set(q.options.map(norm)).size !== q.options.length) return 'duplicate options';
  if (q.options.some((o) => /\b(all|none) of the above\b/i.test(o))) return 'all/none of the above';
  if (!Number.isInteger(q.answerCount) || q.answerCount < 1 || q.answerCount > 5) return 'answer count';
  if (!Array.isArray(q.correctIndices) || q.correctIndices.length !== q.answerCount || new Set(q.correctIndices).size !== q.answerCount) return 'keys do not match answer count';
  if (q.correctIndices.some((i) => !Number.isInteger(i) || i < 0 || i >= q.options.length)) return 'key out of range';
  if (q.correctIndices.length > q.options.length / 2) return 'too many keys for the menu';
  if (words(q.explanation) < 15) return 'explanation too short';
  return null;
}
export function caseFault(c, extra) {
  if (!Array.isArray(extra) || c.questions.length + extra.length !== 4) return 'not four questions';
  const earlier = c.questions.map((q) => q.task);
  for (const q of extra) { const f = questionFault(q, earlier); if (f) return f; earlier.push(q.task); }
  return null;
}

const arg = (k, d) => { const a = process.argv.indexOf(k); return a > 0 ? process.argv[a + 1] : d; };
if (import.meta.main) {
  const out = resolve(arg('--out', STORE));
  const all = sampCases(), short = all.filter((c) => c.questions.length < 4);
  const stored = (dir) => (existsSync(dir) ? new Set(readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))) : new Set());
  if (process.argv.includes('--check')) {
    const have = stored(resolve(STORE));
    console.log(JSON.stringify({ cases: all.length, alreadyFour: all.length - short.length, needWriting: short.length, written: short.filter((c) => have.has(c.id)).length }));
  } else if (process.argv.includes('--merge')) {
    const cases = {}, rejected = [];
    for (const c of short) {
      const file = resolve(out, `${c.id}.json`);
      if (!existsSync(file)) continue;
      const extra = JSON.parse(readFileSync(file, 'utf8')).questions;
      const fault = caseFault(c, extra);
      if (fault) rejected.push({ id: c.id, fault }); else cases[c.id] = extra;
    }
    writeFileSync(PUBLIC_FILE, JSON.stringify({ version: 1, warning: 'Questions 2–4 of these cases were written for GP Atlas practice and await owner review. They are not official CFPC questions.', cases }));
    console.log(JSON.stringify({ merged: Object.keys(cases).length, rejected }));
  } else {
    const { generateResponse, PaymentRequiredError, PermissionDeniedError } = await import('@lovable.dev/ai-gateway');
    mkdirSync(out, { recursive: true });
    const have = new Set([...stored(out), ...stored(resolve(STORE))]);
    const todo = short.filter((c) => !have.has(c.id)).slice(0, Number(arg('--write', 50)));
    const guide = readFileSync('scripts/exam-style-guide.md', 'utf8');
    const instructions = `${guide}\n\nYou write original practice questions in the style of the CFPC Short-Answer Management Problems (SAMP) for family medicine. Never copy or paraphrase any published CFPC sample case. Base every keyed answer on mainstream current family-medicine guidance that holds in both Australia and Canada; avoid jurisdiction-specific rules, item numbers, brand names and local service names. Generic medicine names only. Do not invent new history, findings or results beyond the scenario, except one short update sentence inside a task when the question needs the case to move on.`;
    let done = 0, failed = 0, stop = null;
    const textOf = (r) => r.output_text ?? r.output?.flatMap((o) => o.content ?? []).map((x) => x.text ?? '').join('') ?? '';
    const one = async (c) => {
      const q1 = c.questions[0];
      const need = 4 - c.questions.length;
      const prompt = `Clinical scenario:\n${c.scenario}\n\nQuestion 1 already written (do not repeat it):\n${c.questions.map((q) => `- ${q.task}\n  Keyed answers: ${q.correctIndices.map((i) => q.options[i]).join(' | ')}`).join('\n')}\n\nWrite Questions ${c.questions.length + 1} to 4 (${need} questions) for the SAME scenario. They follow in clinical order after Question 1 and each tests a different step, chosen from: focused further history or examination, investigations, working diagnosis and differentials, immediate management, medicines, communication and shared decisions, follow-up and safety-netting, referral or escalation. Each question is a short-menu question: the task is one or two sentences ending with how many to choose ("Select ONE." / "Select TWO." … up to FOUR); 8 to 12 options, each under 90 characters, all of the same kind and all plausible, with the wrong options being things a weaker candidate would really choose; keyed answers placed at varied positions; never "all of the above". The same wording must also work as a written question where the candidate lists the answers without seeing the menu, so each keyed option must be a specific, self-contained answer. The task must not name the diagnosis unless Question 1 already did.\n\nReturn JSON only: {"questions":[{"task":string,"options":[strings],"answer_count":integer 1-4,"correct_indices":[integers, zero-based, exactly answer_count of them],"explanation":string of 25-70 words giving the reasoning for the keyed answers and why the commonest wrong choice is wrong}]}`;
      for (let attempt = 0; attempt < 2; attempt++) {
        const r = await generateResponse({ model: MODEL, instructions, input: [{ role: 'user', content: prompt }], text: { format: { type: 'json_object' } } });
        let qs;
        try { qs = (JSON.parse(textOf(r)).questions ?? []).map((q) => ({ task: String(q.task ?? '').trim(), options: (q.options ?? []).map((o) => String(o).trim()), answerCount: q.answer_count, correctIndices: [...(q.correct_indices ?? [])].sort((a, b) => a - b), explanation: String(q.explanation ?? '').trim() })); } catch { qs = null; }
        const fault = qs ? caseFault(c, qs) : 'not JSON';
        if (!fault) { writeFileSync(resolve(out, `${c.id}.json`), JSON.stringify({ id: c.id, source: q1.source, model: MODEL, review: 'AI-drafted, unreviewed', questions: qs }, null, 1), { flag: 'wx' }); done++; return; }
        if (attempt === 1) { failed++; console.log(JSON.stringify({ id: c.id, fault })); }
      }
    };
    const queue = [...todo];
    await Promise.all(Array.from({ length: Number(arg('--parallel', 6)) }, async () => {
      while (queue.length && !stop) {
        const c = queue.shift();
        try { await one(c); } catch (e) {
          if (e instanceof PaymentRequiredError || e instanceof PermissionDeniedError) stop = e.code; else { failed++; console.log(JSON.stringify({ id: c.id, error: String(e?.code ?? e?.message) })); }
        }
      }
    }));
    console.log(JSON.stringify({ asked: todo.length, written: done, failed, stopped: stop, remaining: short.length - have.size - done }));
  }
}
