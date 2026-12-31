// Read-only count report: Materials panels and case-based prompts for CBD, PESCI, SOO and SAMP. No file is rewritten.
import { readFileSync, readdirSync } from "node:fs";
import { caseFileMaterials, casePrompts, groupMaterials, hasEvidence, sampHints, sooPoints } from "../src/lib/caseMaterials";

const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
export function stationMaterialAudit() {
  const out: Record<string, { cases: number; withMaterials: number; withEvidence: number; withThreePrompts: number; leaks: string[] }> = {};
  const row = (k: string) => (out[k] ??= { cases: 0, withMaterials: 0, withEvidence: 0, withThreePrompts: 0, leaks: [] });
  const leak = (id: string, title: string, prompts: string[], points: string[], authored: string[]) => prompts.filter((p) => !authored.includes(p)).some((p) => {
    const low = p.toLowerCase();
    return (title.length > 8 && low.includes(title.toLowerCase())) || points.some((pt) => pt.length > 12 && low.includes(pt.toLowerCase()));
  }) ? [id] : [];
  for (const bank of ["cbd", "pesci"]) for (const f of readdirSync(`exam-bank/exam-studio/${bank}`).filter((n) => /-\d+\.json$/.test(n))) {
    const c = read(`exam-bank/exam-studio/${bank}/${f}`); const r = row(bank); r.cases++;
    const groups = caseFileMaterials(c, c.tasks.length);
    if (groups.length) r.withMaterials++;
    if (hasEvidence(groups)) r.withEvidence++;
    const all = c.tasks.map((t: { prompt: string; points: string[] }) => casePrompts({ authored: [t.prompt], points: t.points }));
    if (all.every((p: string[]) => p.length === 3)) r.withThreePrompts++;
    c.tasks.forEach((t: { prompt: string; points: string[] }, i: number) => r.leaks.push(...leak(`${c.id}#${i + 1}`, c.title, all[i], t.points, [t.prompt])));
  }
  const seen = new Set<string>();
  for (const f of ["ccfp-practice", "soo-samp-practice", "ccfp-additional"]) for (const it of read(`exam-bank/exam-studio/${f}.json`).items) {
    if (seen.has(it.id)) continue; seen.add(it.id);
    const r = row(it.format); r.cases++;
    const groups = groupMaterials(it.scenario);
    if (groups.length) r.withMaterials++;
    if (hasEvidence(groups)) r.withEvidence++;
    const checklist = Array.isArray(it.checklist) ? it.checklist.join("\n") : it.checklist;
    const points = it.format === "soo" ? sooPoints(checklist) : (it.options ?? []);
    const prompts = it.format === "soo" ? casePrompts({ authored: it.prompts ?? [], points, style: "patient" }) : sampHints(it.task ?? "", it.scenario, it.answerCount);
    if (prompts.length >= 3) r.withThreePrompts++;
    r.leaks.push(...leak(it.id, it.title, prompts, points, it.prompts ?? []));
  }
  return out;
}
if (import.meta.main) for (const [k, v] of Object.entries(stationMaterialAudit())) console.log(k, { ...v, leaks: v.leaks.length });
