import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children?: ReactNode }) => <a>{children}</a>, useHydrated: () => true }));
vi.mock("@/lib/owner", () => ({ useAllOverrides: () => ({ data: [] }) }));
import { completeDiagnosticRows, keyDiagnosticRows, mergeManagement, treatmentMatches } from "@/lib/mergedManagement";
import { MasterSheet } from "@/components/MasterSheet";
import { Step11Matrix } from "@/components/Step11Matrix";
import type { Redesign } from "@/lib/masterTemplate";
import { spaceBase } from "@/lib/pictureKeys";
import { appendManagementText, sourceManagementAdditions } from "../../scripts/complete-management-from-source";
import { HistoryFull } from "@/components/HistoryFull";

const tx = (condition: string, drug = "supplied drug"): Redesign["treatment"][number] => ({ condition, rows: [{ line: "First option", drug, dose: "supplied dose", se: "supplied side effect", caution: "supplied caution" }] });
describe("merged Part 1 management", () => {
  it("uses the owner's three opening questions and ends detailed history with concerns in both layouts", () => {
    const p = JSON.parse(readFileSync("src/data/pres/0093.json", "utf8"));
    for (const html of [renderToStaticMarkup(<MasterSheet p={p} />), renderToStaticMarkup(<HistoryFull p={p} nc={false} />)]) {
      const dom = new DOMParser().parseFromString(html, "text/html");
      const history = dom.querySelector('[data-step="2A"]')!;
      const text = history.textContent ?? "";
      expect(text.indexOf("What brings you in today?")).toBeLessThan(text.indexOf("Tell me more about it."));
      expect(text.indexOf("Tell me more about it.")).toBeLessThan(text.indexOf("Anything else to discuss?"));
      expect(text.trim()).toMatch(/Any worries or concerns about this\?$/);
      expect(dom.querySelector('[data-step="1A"]')?.textContent ?? "").not.toContain("Anything else to discuss?");
    }
  });
  it("matches complete condition identities, never a shared syndrome word or subtype", () => {
    expect(treatmentMatches(tx("Carpal tunnel syndrome"), "Pronator teres syndrome")).toBe(false);
    expect(treatmentMatches(tx("Stable angina"), "Unstable angina")).toBe(false);
    expect(treatmentMatches({ ...tx("ACS"), covers: ["Acute coronary syndrome"] }, "Acute coronary syndrome")).toBe(true);
  });
  it("keeps multiple medication options and unmatched treatment-only conditions", () => {
    const a = tx("One"), b = tx("One", "other option"), c = tx("Unmatched");
    const result = mergeManagement([{ tier: "common", condition: "One" }], [a, b, c]);
    expect(result.rows[0]?.treatments).toEqual([a, b]);
    expect(result.additional[0]?.treatments).toEqual([c]);
    expect(result.additional[0]?.additionalManagement).toBe(true);
  });
  it("attaches a row-specific treatment to only that occurrence of a duplicate name", () => {
    const rows = keyDiagnosticRows([{ tier: "common", condition: "One" }, { tier: "uncommon", condition: "One" }]);
    const treatment = { ...tx("One", "first row only"), rowKey: rows[0]!.rowKey };
    const result = mergeManagement(rows, [treatment]);
    expect(result.rows[0]?.treatments).toEqual([treatment]);
    expect(result.rows[1]?.treatments).toEqual([]);
    expect(result.additional).toEqual([]);
  });
  it("keeps legacy management notes but removes empty option placeholders when a regimen is supplied", () => {
    const legacy = { condition: "One", note: "Original non-drug action", rows: [{ line: "", drug: "", dose: "", se: "", caution: "" }] };
    const result = mergeManagement([{ tier: "common", condition: "One" }], [legacy, tx("One")]);
    expect(result.rows[0]?.treatments?.[0]?.note).toBe("Original non-drug action");
    expect(result.rows[0]?.treatments?.[0]?.rows).toEqual([]);
    expect(result.rows[0]?.treatments?.[1]?.rows).toEqual(tx("One").rows);
    expect(legacy.rows).toHaveLength(1);
  });
  it("joins a differently worded entry only to one whole, non-masquerade diagnosis and keeps the rest in the same table", () => {
    const rows = [{ tier: "common", condition: "Iron deficiency" }, { tier: "uncommon", condition: "Influenza / COVID-19" }, { tier: "mustNotMiss", condition: "Deep vein thrombosis" }, { tier: "common", condition: "Stable angina" }, { tier: "masquerade", condition: "Depression" }, { tier: "uncommon", condition: "Primary aldosteronism: resistant hypertension or low potassium" }];
    const entries = [tx("Iron Deficiency (Non-anaemic)"), tx("Influenza"), tx("Acute Lower Limb Deep Vein Thrombosis"), tx("Unstable angina"), tx("Depression (MDD)"), tx("Resistant hypertension"), tx("Non-cardiac chest pain"), tx("Levonorgestrel emergency contraception")];
    const result = mergeManagement(rows, entries);
    const names = (i: number) => result.rows[i]?.treatments?.map(t => t.condition);
    expect(names(0)).toEqual(["Iron Deficiency (Non-anaemic)"]);
    expect(names(1)).toEqual(["Influenza"]);
    expect(names(2)).toEqual(["Acute Lower Limb Deep Vein Thrombosis"]);
    expect(names(3)).toEqual([]);
    expect(names(4)).toEqual([]);
    expect(names(5)).toEqual([]);
    expect(result.additional.map(r => r.condition)).toEqual(["Unstable angina", "Depression (MDD)", "Resistant hypertension", "Non-cardiac chest pain", "Levonorgestrel emergency contraception"]);
    expect(result.table).toHaveLength(rows.length + 5);
    expect(result.rows).toHaveLength(rows.length);
    // two equally named diagnoses: never guess
    expect(mergeManagement([{ tier: "common", condition: "Asthma" }, { tier: "mustNotMiss", condition: "Asthma (severe)" }], [tx("Asthma (Adult)")]).additional).toHaveLength(1);
  });
  it("shows scenario entries in the main table and starts rare causes and masquerades closed", () => {
    const html = renderToStaticMarkup(<Step11Matrix merged emphasis rows={[{ tier: "common", condition: "One" }, { tier: "uncommon", condition: "Two" }, { tier: "rare", condition: "Three" }, { tier: "mustNotMiss", condition: "Four" }, { tier: "masquerade", condition: "Five" }, { tier: "scenario", condition: "Six", additionalManagement: true, treatments: [tx("Six")] }]} />);
    const dom = new DOMParser().parseFromString(html, "text/html");
    const closed = (g: string) => !!dom.querySelector(`[data-s11-group="${g}"] > div.hidden`);
    expect(["A", "B", "D", "F"].map(closed)).toEqual([false, false, false, false]);
    expect(["C", "E"].map(closed)).toEqual([true, true]);
    expect(dom.querySelector('[data-s11-group="C"] button')?.getAttribute("aria-expanded")).toBe("false");
    expect(dom.querySelector('[data-s11-group="F"]')?.textContent).toContain("F. Treatment by clinical scenario");
    expect(html).not.toContain("Additional existing management entries");
    expect(html).not.toMatch(/See the (?:related diagnosis|condition’s medication|medication columns)/);
  });
  it("reports missing management but excludes additional masquerade writing", () => {
    const result = mergeManagement([{ tier: "common", condition: "Missing" }, { tier: "mustNotMiss", condition: "Emergency", management: "Existing urgent action" }, { tier: "masquerade", condition: "Masquerade" }], []);
    expect(result.missing).toEqual(["Missing"]);
  });
  it("retains authored diagnostic details and missing original differential rows", () => {
    const rows = completeDiagnosticRows([{ tier: "mustNotMiss", condition: "One", management: "Authored action", disposition: "Immediate transfer" }], [{ tier: "common", condition: "One", features: "Original clue", disposition: "Generic GP fallback" }, { tier: "rare", condition: "Two" }]);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ management: "Authored action", features: "Original clue", disposition: "Immediate transfer" });
  });
  it("does not give professional matrices medication columns", () => {
    const html = renderToStaticMarkup(<Step11Matrix rows={[{ tier: "common", condition: "Consent" }]} professional />);
    expect(html).not.toContain("<th>Adult dose</th>");
    expect(html).toContain("Recommended action");
  });
  it("preserves the explicitly supplied device-product names without introducing unrelated brand labels", () => {
    const p = JSON.parse(readFileSync("src/data/pres/1209.json", "utf8"));
    const html = renderToStaticMarkup(<MasterSheet p={p} />);
    const text = new DOMParser().parseFromString(html, "text/html").body.textContent ?? "";
    expect(text).toContain("budesonide-formoterol Turbuhaler / Rapihaler, DuoResp Spiromax");
    expect(text).not.toContain("Ibilex, cefalexin");
  });
  it.each([26, 62, 93, 100])("keeps old treatment text, five or six columns and consecutive later step labels on sheet %s", n => {
    const p = JSON.parse(readFileSync(`src/data/pres/${String(n).padStart(4, "0")}.json`, "utf8"));
    const html = renderToStaticMarkup(<MasterSheet p={{ ...p, number: n }} />);
    const dom = new DOMParser().parseFromString(html, "text/html");
    const merged = dom.querySelector('[data-step="11"]')!;
    expect(merged).not.toBeNull();
    // Owner 1 Jan 2027: medicine, dose, side effects and contraindications sit inside Initial management, not in columns of their own.
    const heads = [...(merged.querySelectorAll(".cp-merged-management thead tr")[0]?.children ?? [])].map(h => h.textContent);
    expect(heads).toHaveLength(5);
    for (const gone of ["Medication", "Adult dose", "Common side effects", "Contraindications and cautions"]) expect(heads).not.toContain(gone);
    // Step 13: three columns, with every safety item of the sheet still shown under the dose.
    const ref = dom.querySelector(".cp-drugref");
    if (ref) {
      expect([...(ref.querySelector("thead tr")?.children ?? [])].map(h => h.textContent)).toEqual(["Drug and class", "Indication", "Dose and safety"]);
      const shown = ref.textContent?.replace(/\s+/g, " ") ?? "";
      for (const x of p.drugs ?? []) for (const field of ["indication", "dose", "contraindications", "sideEffects", "interactions", "monitoring"] as const) if (x[field]?.trim()) expect(shown, `${x.drug} ${field}`).toContain(x[field].replace(/\s+/g, " ").trim());
      for (const x of p.redesign?.drugRef ?? []) for (const field of ["indication", "se", "serious", "interactions", "monitoring"] as const) if (x[field]?.trim()) expect(shown, `${x.drug} ${field}`).toContain(x[field].replace(/\s+/g, " ").trim());
    }
    expect(merged.textContent).not.toContain("See Step 12");
    for (const old of [13, 14, 15, 16, 17, 18, 19]) {
      const section = dom.querySelector(`[data-picture-step="${old}"]`);
      if (section) expect(section.getAttribute("data-step")).toBe(String(old - 1));
    }
    expect(dom.querySelector('[data-step="12"]')?.textContent).not.toContain("Treatment and management – condition");
    if (p.redesign) {
      for (const t of p.redesign.treatment) for (const row of t.rows) for (const field of ["drug", "dose", "se", "caution"] as const) if (row[field]) expect(merged.textContent?.replace(/\s+/g, " ")).toContain(row[field].replace(/\s+/g, " "));
    } else {
      for (const t of p.conditionMgmt ?? []) for (const field of ["condition", "medicines", "sideEffects", "contraindications", "monitoring", "initialManagement"] as const) if (t[field]) expect(merged.textContent?.replace(/\s+/g, " ")).toContain(t[field].replace(/\s+/g, " "));
    }
    expect(merged.getAttribute("data-extra-picture-step")).toBe("12");
    expect(spaceBase("Treatment and management", "12")).toBe("step-12");
    expect(spaceBase("Procedures, home care", dom.querySelector('[data-step="12"]')?.getAttribute("data-picture-step") ?? "13")).toBe("step-13");
  });
  it("copies only an existing same-sheet non-masquerade action and preserves all original bytes", () => {
    const p = JSON.parse(readFileSync("src/data/pres/0093.json", "utf8"));
    p.conditionMgmt = [];
    p.template.ddxRows = [{ tier: "common", condition: "One", management: "Existing source action" }, { tier: "masquerade", condition: "Two", management: "Do not add" }];
    const additions = sourceManagementAdditions(p);
    expect(additions).toHaveLength(1);
    expect(additions[0]?.initialManagement).toBe("Existing source action");
    expect(additions[0]?.medicines).toBe("");
    const original = '{ "conditionMgmt": [], "unrelated": "unchanged" }\n';
    const edit = appendManagementText(original, additions)!;
    expect(edit.output.slice(0, edit.insertionAt) + edit.output.slice(edit.insertionAt + edit.insertionLength)).toBe(original);
    expect(sourceManagementAdditions({ ...p, conditionMgmt: additions })).toEqual([]);
  });
  it("every appended management entry is the same sheet’s original action, without new prescribing claims", () => {
    const audit = JSON.parse(readFileSync("docs/audits/part1-management-20261227.json", "utf8")) as { changes: { path: string; originalCount: number; added: number }[] };
    let checked = 0;
    const outsideFills = new Set<string>();
    if (existsSync("docs/audits/outside-edits-repair-20261228.json")) for (const x of (JSON.parse(readFileSync("docs/audits/outside-edits-repair-20261228.json", "utf8")) as { sheets: { path: string; ops: { type: string; path: string }[] }[] }).sheets) for (const op of x.ops) if (op.type === "fill") outsideFills.add(`${x.path}${op.path}`);
    for (const edit of audit.changes) {
      const p = JSON.parse(readFileSync(edit.path, "utf8"));
      const additions = p.conditionMgmt.slice(edit.originalCount, edit.originalCount + edit.added);
      expect(additions, edit.path).toHaveLength(edit.added);
      for (const [offset, t] of additions.entries()) {
        const index = Number(/\[(\d+)\]/.exec(t.managementSource)?.[1]);
        const original = p.template.ddxRows[index];
        expect(t.initialManagement, edit.path).toBe(original.management);
        expect(t.condition, edit.path).toBe(original.condition);
        expect(original.tier).not.toBe("masquerade");
        // A medicine cell may hold text only where the 28 Dec outside-edit repair recorded that empty cell being filled.
        if (t.medicines !== "") expect(outsideFills.has(`${edit.path}/conditionMgmt/${edit.originalCount + offset}/medicines`), `${edit.path} ${t.condition}`).toBe(true);
        checked++;
      }
    }
    expect(checked).toBe(audit.changes.reduce((total, change) => total + change.added, 0));
    expect(checked).toBeGreaterThan(0);
  });
  it("second-stage entries are labelled copies or labelled drafts for the sheet’s own listed conditions, never masquerades or brands", () => {
    const stage = JSON.parse(readFileSync("docs/audits/part1-management-stage2.json", "utf8")) as { appends: { path: string; kind: string; originalCount: number; added: number }[] };
    const BRAND = /\b(Panadol|Nurofen|Ventolin|Lipitor|Crestor|Zoloft|Lexapro|Endone|OxyContin|Valium|Xanax|Augmentin|Keflex|Voltaren|Celebrex|Lyrica|Ozempic|Eliquis|Xarelto|Lasix|Nexium|Seroquel|Narcan|EpiPen|Clexane|Plavix)\b/;
    const cache = new Map<string, { conditionMgmt: { condition: string; medicines: string; medication?: string; initialManagement?: string; sideEffects: string; contraindications: string; managementSource?: string }[]; differentials?: unknown; notToBeMissed?: { condition: string }[]; template?: { ddxRows?: { condition: string; tier: string }[] }; presentation?: string }>();
    const load = (path: string) => cache.get(path) ?? cache.set(path, JSON.parse(readFileSync(path, "utf8"))).get(path)!;
    const byNumber = (n: number) => { const f = String(n).padStart(4, "0"); try { return load(`src/data/pres/${f}.json`); } catch { return load(`src/data/cardio/${String(n).padStart(3, "0")}.json`); } };
    let copies = 0, drafts = 0;
    for (const edit of stage.appends) {
      const p = load(edit.path);
      const masquerades = new Set((p.template?.ddxRows ?? []).filter(r => r.tier === "masquerade").map(r => r.condition));
      const listedOutsideMasquerades = new Set((p.template?.ddxRows ?? []).filter(r => r.tier !== "masquerade").map(r => r.condition));
      for (const row of p.notToBeMissed ?? []) listedOutsideMasquerades.add(row.condition);
      const d = p.differentials as { common?: string[]; lessCommon?: string[]; rare?: string[] } | undefined;
      if (d && !Array.isArray(d)) for (const c of [...(d.common ?? []), ...(d.lessCommon ?? []), ...(d.rare ?? [])]) listedOutsideMasquerades.add(c);
      const additions = p.conditionMgmt.slice(edit.originalCount, edit.originalCount + edit.added);
      expect(additions, edit.path).toHaveLength(edit.added);
      for (const t of additions) {
        expect(listedOutsideMasquerades.has(t.condition), `${edit.path}: ${t.condition}`).toBe(true);
        expect(masquerades.has(t.condition) && !listedOutsideMasquerades.has(t.condition)).toBe(false);
        expect(Object.values(t).join(" ")).not.toMatch(BRAND);
        if (edit.kind === "cross") {
          const m = /^Copied unchanged from sheet (\d+) conditionMgmt\[(\d+)\] \(same condition name, same patient group\)$/.exec(t.managementSource ?? "");
          expect(m, edit.path).not.toBeNull();
          const source = byNumber(Number(m![1])).conditionMgmt[Number(m![2])]!;
          expect(t.medicines).toBe(source.medicines);
          expect(t.sideEffects).toBe(source.sideEffects ?? "");
          expect(t.contraindications).toBe(source.contraindications ?? "");
          copies++;
        } else {
          expect(edit.kind).toBe("drafted");
          expect(t.managementSource).toMatch(/^AI-drafted, unreviewed \(/);
          expect((t.initialManagement ?? "").length).toBeGreaterThanOrEqual(40);
          if (t.medication) { expect(t.medicines).not.toBe(""); expect(t.sideEffects).not.toBe(""); expect(t.contraindications).not.toBe(""); }
          drafts++;
        }
      }
    }
    expect(copies).toBe(415);
    expect(copies + drafts).toBe(stage.appends.reduce((n, a) => n + a.added, 0));
  });
  it("places pathophysiology under the condition without a separate column and never shares it between rows", async () => {
    const { withPathophysiology } = await import("@/lib/step11Pathophysiology");
    const index = { names: { asthma: "General asthma line.", "pulmonary embolism": "Clot line." }, sheets: { "26": { asthma: "Sheet's own asthma line." } } };
    const rows: Parameters<typeof Step11Matrix>[0]["rows"] = [{ tier: "common", condition: "Asthma" }, { tier: "mustNotMiss", condition: "Asthma" }, { tier: "uncommon", condition: "Pulmonary embolism (PE)" }, { tier: "rare", condition: "Severe asthma" }, { tier: "scenario", condition: "Pulmonary embolism" }];
    expect(withPathophysiology(rows, index, 26).map(r => r.pathophysiology)).toEqual(["Sheet's own asthma line.", undefined, "Clot line.", undefined, undefined]);
    expect(withPathophysiology(rows, index, 1).map(r => r.pathophysiology)[0]).toBe("General asthma line.");
    expect(withPathophysiology(rows, undefined, 26).every(r => r.pathophysiology === undefined)).toBe(true);
    const html = (r: Parameters<typeof Step11Matrix>[0]["rows"]) => renderToStaticMarkup(<Step11Matrix merged emphasis rows={r} />);
    expect(html(rows)).not.toContain("<th>Pathophysiology</th>");
    expect(html(rows)).not.toContain('class="cp-patho"');
    const filled = html(withPathophysiology(rows, index, 26));
    expect(filled).not.toContain("<th>Pathophysiology</th>");
    expect(filled).not.toContain('data-label="Pathophysiology"');
    const filledDom = new DOMParser().parseFromString(filled, "text/html");
    expect(filledDom.querySelector("table thead")?.querySelectorAll("th").length).toBe(5);
    expect(filledDom.querySelectorAll(".cp-patho")).toHaveLength(2);
    expect(filledDom.querySelector('td[data-label="Condition"] .cp-patho')?.textContent).toBe("Sheet's own asthma line.");
    const peRow = [...filledDom.querySelectorAll("tbody tr")].find(row => row.textContent?.includes("Pulmonary embolism (PE)"));
    expect(peRow?.querySelector('td[data-label="Condition"] .cp-patho')?.textContent).toBe("Clot line.");
    expect(filled).not.toContain("Pathophysiology:");
  });
  it("packages a hand-written mechanism line for every chest pain Step 11 row and only whole-name matches elsewhere", () => {
    const index = JSON.parse(readFileSync("public/data/step11-pathophysiology.json", "utf8"));
    const p = JSON.parse(readFileSync("src/data/pres/0026.json", "utf8"));
    const identity = (t: string) => t.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim();
    for (const row of p.template.ddxRows) expect(index.sheets["26"][identity(row.condition)], row.condition).toBeTruthy();
    const audit = JSON.parse(readFileSync("docs/audits/step11-pathophysiology-20270101.json", "utf8"));
    for (const m of audit.matches) expect([identity(m.condition), identity(m.condition.replace(/\s*[([][^)\]]*[)\]]\s*/g, " "))]).toContain(m.name);
  });
});
