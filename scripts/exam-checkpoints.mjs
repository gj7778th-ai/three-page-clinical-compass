// Durable per-topic checkpoints for exam-writing runs (owner 15 Dec 2026): finished topics are never rewritten; failed topics retried at most MAX_TRIES times.
import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
export const CP_FILE = 'drafts/ai-generated/exam-checkpoints.json';
export const MAX_TRIES = 3;
export const cpKey = (bank, fmt, topic) => `${bank}|${fmt}|${String(topic).trim()}`;
export const loadCp = (file = CP_FILE) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {});
export const saveCp = (cp, file = CP_FILE) => { writeFileSync(file + '.tmp', JSON.stringify(cp)); renameSync(file + '.tmp', file); };
export const pending = (cp, bank, fmt, topics) => topics.filter((t) => { const e = cp[cpKey(bank, fmt, t)]; return !e?.done && (e?.tries ?? 0) < MAX_TRIES; });
export const record = (cp, bank, fmt, topic, ok) => { const k = cpKey(bank, fmt, topic), e = cp[k] ?? {}; cp[k] = ok ? { done: true } : { tries: (e.tries ?? 0) + 1 }; return cp; };
export const topicOf = (s) => String(s ?? '').match(/^this exam topic \([^)]*\): ([\s\S]*?)\. Style: /)?.[1] ?? null;
