// Deterministic, zero-credit clean-up of AI presentation drafts before import:
// fills blank history mnemonic/letters, drops history items without a question,
// removes incomplete riskTool objects. Never adds clinical text.
// Usage: node scripts/normalize-pres-drafts.mjs <outDir> <id...>
import fs from "node:fs";
const [out, ...ids] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
for (const id of ids) {
  const f = `drafts/ai-generated/pres/${String(id).padStart(4, "0")}.json`;
  if (!fs.existsSync(f)) continue;
  const p = JSON.parse(fs.readFileSync(f, "utf8"));
  const h = p.history;
  if (h) {
    if (!h.mnemonic?.trim()) h.mnemonic = "Focused history";
    h.items = (h.items ?? []).filter((x) => x?.question?.trim());
    h.items.forEach((x, i) => { if (!x.letter?.trim()) x.letter = String(i + 1); });
  }
  const r = p.riskTool;
  if (r && !(r.name && r.columns && r.rows && r.actions)) delete p.riskTool;
  fs.writeFileSync(`${out}/${String(id).padStart(4, "0")}.json`, JSON.stringify(p, null, 2) + "\n");
}
