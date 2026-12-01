// Writes public/data/citation-flags.json: per presentation number, how many references lack a year, have an impossible year or may be superseded.
import fs from "fs";
import { parseCitation } from "../src/lib/citations";
const out: Record<string, { refs: number; flagged: number }> = {};
for (const f of fs.readdirSync("src/data/pres").filter((x) => x.endsWith(".json"))) {
  const d = JSON.parse(fs.readFileSync(`src/data/pres/${f}`, "utf8"));
  const refs: string[] = d.references ?? [];
  out[String(d.number)] = { refs: refs.length, flagged: refs.filter((r) => parseCitation(String(r)).flag).length };
}
fs.writeFileSync("public/data/citation-flags.json", JSON.stringify(out));
console.log(Object.keys(out).length, "sheets");
