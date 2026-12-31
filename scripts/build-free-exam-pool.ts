/** Builds public/exam-free/pool.json: the fixed public sample the free practice paper draws from. The full question
 *  bank is delivered only to subscribers, so the free paper needs its own small set. Deterministic: items are copied
 *  unchanged from the packaged chunks, spread evenly through each level, skipping structurally faulty items and any
 *  item shadowed by an original with the same id. Run with: bun scripts/build-free-exam-pool.ts */
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { auditItem } from "../src/lib/examReviewFlags";
import type { Format, Item } from "../src/lib/examStudio";

export const FREE_POOL: Record<Format, number> = { mcq: 60, kfp: 30, emq: 8, cce: 6, osce: 6, stamps: 6 };
const LEVEL_SHARE: [string, number][] = [["Moderate", 0.4], ["Difficult", 0.4], ["Very difficult", 0.2]];

function chunkItems(f: Format): Item[] {
  return readdirSync("exam-bank/exam-studio").filter((n) => new RegExp(`^${f}-\\d+\\.json$`).test(n)).sort()
    .flatMap((n) => { const p = JSON.parse(readFileSync(`exam-bank/exam-studio/${n}`, "utf8")) as { items?: Item[] } | Item[]; return Array.isArray(p) ? p : p.items ?? []; });
}
const spread = <T,>(rows: T[], n: number): T[] => (rows.length <= n ? rows : Array.from({ length: n }, (_, i) => rows[Math.floor(((i + 0.5) * rows.length) / n)]!));

const formats: Partial<Record<Format, Item[]>> = {};
for (const f of Object.keys(FREE_POOL) as Format[]) {
  const originals = new Set((JSON.parse(readFileSync(`exam-bank/studio-original/${f}.json`, "utf8")) as Record<string, unknown>[]).map((r) => r["id"]));
  const ok = chunkItems(f).filter((it) => !originals.has(it["id"]) && !auditItem(f, it).some((x) => x.severity === "structural")
    && (f !== "emq" || (Array.isArray(it["vignettes"]) && it["vignettes"].length >= 7)));
  ok.sort((a, b) => a.sid.localeCompare(b.sid));
  const picked: Item[] = [];
  for (const [level, share] of LEVEL_SHARE) picked.push(...spread(ok.filter((it) => it.level === level), Math.max(1, Math.round(FREE_POOL[f] * share))));
  formats[f] = picked;
  console.log(f, picked.length);
}
mkdirSync("public/exam-free", { recursive: true });
writeFileSync("public/exam-free/pool.json", JSON.stringify({ note: "Free practice sample; copied unchanged from the packaged bank.", formats }));
