// Builds public/data/search-index.json for the Part 1 condition search (owner 12 Dec 2026). Reads packaged files only; no AI.
// Rerun after adding sheets, guides or exam items: bun scripts/build-search-index.ts
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { CHAT_GUIDES } from "../src/lib/chatGuides";
import { CARE_PLANS } from "../src/lib/carePlans";
import { EXAM_MODULES } from "../src/lib/examModules";
import { GP_AIDS } from "../src/lib/gpAids";
import numbers from "../src/data/presentation-numbers.json";

type Doc = { k: string; t: string; l: string; x: string };
const docs: Doc[] = [];
const flat = (v: unknown): string[] => (v == null ? [] : typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(flat) : typeof v === "object" ? Object.values(v as object).flatMap(flat) : []);
const low = (s: string[]) => s.join(" | ").toLowerCase().replace(/\s+/g, " ");
const P = numbers as Record<string, number>;

for (const f of readdirSync("src/data/pres").filter((f) => f.endsWith(".json"))) {
  const d = JSON.parse(readFileSync(`src/data/pres/${f}`, "utf8"));
  const n = Number(f.replace(".json", ""));
  const names = (v: unknown): string[] => (Array.isArray(v) ? v.flatMap((x) => typeof x === "string" ? [x] : x && typeof x === "object" ? [String((x as Record<string, unknown>)["name"] ?? (x as Record<string, unknown>)["condition"] ?? (x as Record<string, unknown>)["dx"] ?? (x as Record<string, unknown>)["diagnosis"] ?? "")] : []) : []);
  const df = d.differentials ?? {};
  const dx = [...new Set([...names(df.common), ...names(df.lessCommon), ...names(df.rare), ...names(d.masquerades), ...names(d.notToBeMissed)].map((s) => s.split(/ [–-] |[:;.]/)[0]!.trim().slice(0, 70).toLowerCase()))];
  docs.push({ k: "p", t: `P${P[String(n)] ?? n} · ${d.title ?? ""}`, l: String(n), x: low([d.title ?? "", d.subtitle ?? "", ...dx]) });
}
for (const m of EXAM_MODULES) {
  let h = ""; try { h = readFileSync(`public/exam-modules/${m.slug}.html`, "utf8").match(/<h[23][^>]*>[^<]*/g)?.map((x) => x.replace(/<[^>]*>/, "")).join(" | ") ?? ""; } catch { /* missing sheet */ }
  docs.push({ k: "e", t: m.title, l: m.slug, x: low([m.title, h]) });
}
for (const g of CHAT_GUIDES.filter((g) => !g.hidden)) {
  let headings = "";
  try {
    headings = readFileSync(`public/chat-guides/${g.slug}.html`, "utf8")
      .match(/<h[23][^>]*>[\s\S]*?<\/h[23]>/g)?.map((s) => s.replace(/<[^>]+>/g, " ")).join(" | ") ?? "";
  } catch { /* Unwritten guides have no searchable sections yet. */ }
  docs.push({ k: "g", t: g.title, l: g.slug, x: low([g.title, g.group, headings]) });
}
for (const c of CARE_PLANS) docs.push({ k: "c", t: c.title, l: c.slug, x: low([c.title, c.brief]) });
for (const a of GP_AIDS) docs.push({ k: "a", t: a.title, l: a.slug, x: low([a.title, a.topic ?? ""]) });
for (const f of readdirSync("public/emergency").filter((f) => f.endsWith(".json"))) {
  const d = JSON.parse(readFileSync(`public/emergency/${f}`, "utf8"));
  docs.push({ k: "m", t: `${d.id} · ${d.title}`, l: d.id, x: low([d.title]) });
}
for (const pl of JSON.parse(readFileSync("public/data/uploaded-clinical-plates.json", "utf8")) as { title: string; group: string }[])
  docs.push({ k: "pl", t: pl.title.replace(/\(\d+\)$/, "").trim(), l: pl.group, x: low([pl.title, pl.group.replace(/_/g, " ")]) });
// Exam Studio: neutral titles and topics per format, counted on the client.
const exam: Record<string, string[]> = {};
for (const f of readdirSync("exam-bank/exam-studio").filter((f) => /^[a-z]+-\d+\.json$/.test(f))) {
  const d = JSON.parse(readFileSync(`exam-bank/exam-studio/${f}`, "utf8"));
  const fmt = String(d.format ?? f.split("-")[0]);
  for (const it of d.items ?? []) (exam[fmt] ??= []).push(low([String(it.title ?? ""), String(it.theme ?? ""), String(it.topic ?? "").slice(0, 80)]));
}
writeFileSync("public/data/search-index.json", JSON.stringify({ docs, exam }));
console.log(docs.length, "docs;", Object.entries(exam).map(([k, v]) => `${k} ${v.length}`).join(", "));
