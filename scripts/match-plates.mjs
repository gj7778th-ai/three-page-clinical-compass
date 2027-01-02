// Deterministic: link uploaded clinical plates to presentation sheets by specific topic words (owner 15 Dec 2026).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
export const STOP = new Set("small major fluid fluids marker markers laboratory balance withhold black double tissue consultation pain clinical signs sign atlas key guide overview features feature approach assessment management diagnosis differential differentials causes cause common types type chart table summary quick reference poster infographic system systems examination exam findings finding normal abnormal values patterns pattern adult adults child children paediatric pediatric acute chronic disease diseases disorder disorders syndrome syndromes condition conditions health medicine medical general practice primary care review the and with for from into of in on to a an at by vs versus part plus how what when gp atlas test tests testing tool tools red flags flag body left right upper lower stage stages early late treatment therapy imaging radiology xray ray scan ultrasound photo picture image lesions lesion skin eye eyes chest heart blood brain head neck back feeling feel have having my me i it is am been get got lump lumps swelling positive negative safety physical history monitoring systematic after change pathway pathology diagnosi diagnostic malignant benign infection strategie request disability mental sugar complete comprehensive illustrated reading setup device devices understanding advice concern concerned partner doctor patient patients prolonged persistent minor started going start started symptom symptoms thought though harming help needs need injury injuries emergency australian joint metabolic arterial peripheral replacement appearance abnormalitie vision problem liver kidney chemical video taking prescription stres pulmonary breast hearing thyroid sleep scaly viral carcinoma depression anxiety infestation erythema fracture other plant associated matter organ clinician white causing posterior anterior healing movement hormone visual driving surgical counselling gland pigmented parasitic trauma psychological product region essential healthy systemic succes state mother producing disruption cardiac respiratory neurological cervical cardiovascular cognitive".split(" ").filter((w) => !["breast","hearing","thyroid","sleep","scaly","viral","carcinoma","depression","anxiety","infestation","erythema","fracture"].includes(w)));
export const tokens = (s) => String(s).toLowerCase().replace(/\(\d+\)/g, " ").replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).map((w) => w.replace(/(?<=..)s$/, "")).filter((w) => w.length >= 5 && !STOP.has(w) && !/^\d+$/.test(w));
const PROC = /\bplacement|insertion|procedure|how to|technique|cannulation|suturing|intubation|cricothyr|injection site/i;
const NONCLIN = /need help|patient asks|complaint|certificate|form\b|report|letter|consent|confidential|assault|dilemma|insurance|fitness|exaggerate|coordinat|patient|clinician|telehealth|video vs|phone|referral|documentation/i;
/** Reviewed false matches (owner, 2 Jan 2027): sheet number → matched words that must not attach a picture there. */
// Resolved as a plain path: under the browser-like test environment the global URL class is not the one node:fs accepts.
const BLOCKED = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "plate-link-blocks.json"), "utf8"));
export function matchPlates(plates, sheets, max = 3) {
  const out = {};
  // Imported single-sign radiology pictures (they carry a provenance note) are gallery pictures only: short sign names match ordinary words on unrelated sheets.
  plates = plates.filter((p) => !/_/.test(p.title) && !PROC.test(p.title) && !p.note);
  const df = (list) => { const m = new Map(); for (const x of list) for (const w of new Set(x)) m.set(w, (m.get(w) ?? 0) + 1); return m; };
  const pdf = df(plates.map((p) => tokens(p.title))), sdf = df(sheets.map((s) => tokens(s.title)));
  const specific = (w) => (pdf.get(w) ?? 0) <= 4 && (sdf.get(w) ?? 0) <= 25;
  for (const s of sheets) {
    if (NONCLIN.test(s.title)) continue;
    const st = new Set(tokens(`${s.title} ${s.shortTitle ?? ""}`).filter(specific));
    if (!st.size) continue;
    const hits = [];
    for (const p of plates) {
      if (PROC.test(p.title)) continue;
      const words = [...new Set(tokens(p.title))].filter((w) => st.has(w) && specific(w) && s.ddx.has(w));
      if (words.length) hits.push({ sha256: p.sha256, url: p.url, title: p.title, section: /Radiology/.test(p.group) ? "investigations" : "examination", word: words.join(", "), n: words.length });
    }
    hits.sort((a, b) => b.n - a.n || a.title.localeCompare(b.title));
    const kept = hits.filter((h) => !(BLOCKED[s.n] ?? []).some((w) => h.word.split(", ").includes(w)));
    if (kept.length) out[s.n] = kept.slice(0, max).map(({ n, ...h }) => h);
  }
  return out;
}
if (process.argv[1]?.endsWith("match-plates.mjs")) {
  const plates = JSON.parse(fs.readFileSync("public/data/uploaded-clinical-plates.json", "utf8"));
  const cat = JSON.parse(fs.readFileSync("src/data/catalogue.json", "utf8"));
  const sheets = cat.map((c) => { const f = `src/data/pres/${String(c.n).padStart(4, "0")}.json`; if (!fs.existsSync(f)) return null; const j = JSON.parse(fs.readFileSync(f, "utf8")); const dd = j.differentials ?? {}; return { n: c.n, title: c.t, shortTitle: j.shortTitle, ddx: new Set(tokens([...(dd.common ?? []), ...(dd.lessCommon ?? []), ...(dd.rare ?? []), ...(j.notToBeMissed ?? []).map((x) => x.condition), j.title ?? ""].join(" "))) }; }).filter(Boolean);
  const links = matchPlates(plates, sheets);
  fs.writeFileSync("src/data/refs/plate-links.json", JSON.stringify(links));
  console.log(Object.keys(links).length, "sheets linked");
}
