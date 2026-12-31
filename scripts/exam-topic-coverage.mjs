// Free, deterministic: counts Exam Studio items per college topic and format by keyword match on title/topic/scenario.
import fs from "node:fs";
const banks = JSON.parse(fs.readFileSync("scripts/exam-bank-topics.json", "utf8"));
const dir = "exam-bank/exam-studio", FMT = ["mcq", "emq", "kfp", "osce", "cce", "stamps"];
const text = {};
for (const f of FMT) {
  text[f] = [];
  for (const file of fs.readdirSync(dir).filter((n) => n.startsWith(f + "-") && n.endsWith(".json"))) {
    const j = JSON.parse(fs.readFileSync(`${dir}/${file}`, "utf8"));
    for (const it of Array.isArray(j) ? j : j.items || []) text[f].push(JSON.stringify([it.title, it.topic, it.theme, it.scenario, it.stem]).toLowerCase());
  }
}
const STOP = new Set(["and", "the", "of", "in", "with", "for", "or", "to", "a", "unusual", "acute", "chronic"]);
const words = (t) => t.toLowerCase().replace(/^unusual:\s*/, "").split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !STOP.has(w));
const rows = [["Bank", "Topic", ...FMT.map((f) => f.toUpperCase())]];
for (const [bank, topics] of Object.entries(banks)) for (const t of topics) {
  const w = words(t); if (!w.length) continue;
  rows.push([bank.toUpperCase(), t, ...FMT.map((f) => text[f].filter((s) => w.every((x) => s.includes(x))).length)]);
}
const out = process.argv[2] || "/mnt/documents/exam-topic-coverage.csv";
fs.writeFileSync(out, rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n"));
const gaps = rows.slice(1).filter((r) => r.slice(2).every((n) => n === 0)).length;
console.log(JSON.stringify({ topics: rows.length - 1, noItems: gaps, out }));
