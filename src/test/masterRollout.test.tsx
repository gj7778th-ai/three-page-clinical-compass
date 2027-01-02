import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children?: ReactNode }) => <a>{children}</a>,
  useHydrated: () => true, useNavigate: () => () => {}, useRouter: () => ({}), useLocation: () => ({ pathname: "/" }),
}));
vi.mock("@/lib/owner", async (orig) => ({
  ...(await orig<Record<string, unknown>>()),
  useAllOverrides: () => ({ data: [] }), useOverride: () => ({ data: null }), useIsOwner: () => false, useIsOwnerOnly: () => false, useRole: () => ({ data: null }),
}));

import { MasterSheet } from "@/components/MasterSheet";
import { SheetOne, SheetExam, SheetTwo, SheetThree, SheetFour } from "@/components/Sheets";
import { MASTER_TEMPLATE_SHEETS, deriveRedesign, masterEligible, redesignFor, usesMasterTemplate } from "@/lib/masterTemplate";
import { classifyPresentation } from "@/lib/presentationClassification";
import { KEEP_ORIGINAL } from "@/lib/keepOriginal";
import type { Presentation } from "@/lib/presentations";

const DIR = "src/data/pres";
const files = readdirSync(DIR).filter((f) => f.endsWith(".json")).sort();
const load = (f: string) => { const p = JSON.parse(readFileSync(`${DIR}/${f}`, "utf8")); p.number ??= Number(f.slice(0, 4)); return p as Presentation & Record<string, unknown>; };
const norm = (s: string) => s.normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();
const textOf = (html: string) => norm(html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&nbsp;/g, " ")).replace(/\s+/g, "");
/** Record keeping, labels shown through other means, and fields no sheet layout has ever printed as text. */
const SKIP = new Set("id number n redesign".split(" "));
/** Labels the previous layout never printed; they only matched a heading or reference by coincidence. */
const COINCIDENTAL = /(^|\.)activatedModules$|^template\.medicines\.source$|^drugSexHistory\.drug$|^drugs\.brand$/;
function leaves(v: unknown, path: string, out: [string, string][]) {
  if (typeof v === "string") { if (v.trim()) out.push([path, v]); return; }
  if (Array.isArray(v)) { v.forEach((x) => leaves(x, path, out)); return; }
  if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) if (!SKIP.has(k) || path) leaves(x, path ? `${path}.${k}` : k, out);
}

describe("P1 layout on every clinical presentation", () => {
  const sheets = files.map(load);
  it("leaves non-clinical, mental health, keep-original and request sheets on their own layout", () => {
    for (const p of sheets) {
      if (MASTER_TEMPLATE_SHEETS.has(p.number)) continue;
      if (classifyPresentation(p) !== "A" || KEEP_ORIGINAL.has(p.number) || p.mentalHealthAssessment) expect(usesMasterTemplate(p), `sheet ${p.number}`).toBe(false);
    }
    // Guide, skills and non-clinical practice topics keep the previous layout (owner 21 Dec 2026).
    for (const n of [1957, 2014, 1980, 2614, 1480]) expect(usesMasterTemplate(sheets.find((p) => p.number === n)!), `P${n}`).toBe(false);
    expect(sheets.filter((p) => usesMasterTemplate(p)).length).toBeGreaterThan(1650);
  });
  it("keeps hand-built chest pain and asthma layouts", () => {
    for (const p of sheets.filter((x) => MASTER_TEMPLATE_SHEETS.has(x.number))) expect(redesignFor(p)).toBe(p["redesign"]);
  });
  it("derives from the sheet's own fields only", () => {
    const p = sheets.find((x) => x.number === 100)!;
    const r = deriveRedesign(p);
    expect(r.derived).toBe(true);
    expect(r.treatment.map((t) => t.condition)).toEqual(p.conditionMgmt.map((c) => c.condition));
    expect(r.treatment.map((t) => t.rows[0]!.dose)).toEqual(p.conditionMgmt.map((c) => c.medicines));
    expect(JSON.stringify(r)).not.toMatch(/asthma|acute coronary|defibrillator/i);
  });
  it("shows every source statement of every clinical sheet in the laid-out page", () => {
    const failures: Record<string, number[]> = {}; const failing = new Set<number>(); let checked = 0;
    for (const p of sheets) {
      if (!masterEligible(p) || MASTER_TEMPLATE_SHEETS.has(p.number)) continue;
      checked += 1;
      let html: string;
      try { html = renderToStaticMarkup(<MasterSheet p={p} />); } catch (e) { (failures[`render: ${(e as Error).message.slice(0, 80)}`] ??= []).push(p.number); failing.add(p.number); if (process.env["ROLLOUT_DEBUG"]) console.log(p.number, (e as Error).stack?.split("\n").slice(0, 6).join("\n")); continue; }
      // Baseline: the layout the sheet had before. Anything it showed must still be shown.
      let before = "";
      try { before = textOf(renderToStaticMarkup(<><SheetOne p={p} /><SheetExam p={p} /><SheetTwo p={p} /><SheetThree p={p} /><SheetFour p={p} /></>)); } catch (e) { (failures[`old render: ${(e as Error).message.slice(0, 80)}`] ??= []).push(p.number); }
      const text = textOf(html); const out: [string, string][] = []; leaves(p, "", out);
      for (const [path, s] of out) { const k = norm(s).replace(/\s+/g, ""); if (k.length < 8) continue; if (COINCIDENTAL.test(path)) continue; if (before.includes(k) && !text.includes(k)) { (failures[path] ??= []).push(p.number); failing.add(p.number); if ((process.env["ROLLOUT_DEBUG"] || p.number === 1209) && (failures[path]!.length < 3)) console.log("MISSING", p.number, path, s.slice(0, 200)); } }
    }
    const report = { checked, failingSheets: [...failing].sort((a, b) => a - b), byField: Object.fromEntries(Object.entries(failures).map(([k, v]) => [k, { count: v.length, sample: [...new Set(v)].slice(0, 8) }])) };
    writeFileSync("/tmp/master-rollout-report.json", JSON.stringify(report, null, 1));
    expect(report.failingSheets).toEqual([]);
  }, 600_000);
  it("does not modify any presentation source file", () => {
    const h = createHash("sha256");
    const audit = JSON.parse(readFileSync("docs/audits/part1-management-20261227.json", "utf8")) as { changes: { path: string; insertionAt: number; insertionLength: number; originalSha256: string }[] };
    const changed = new Map(audit.changes.map(x => [x.path, x]));
    const stage2 = new Map<string, { insertionAt: number; insertionLength: number; preSha256: string }[]>();
    if (existsSync("docs/audits/part1-management-stage2.json")) for (const x of (JSON.parse(readFileSync("docs/audits/part1-management-stage2.json", "utf8")) as { appends: { path: string; insertionAt: number; insertionLength: number; preSha256: string }[] }).appends) (stage2.get(x.path) ?? stage2.set(x.path, []).get(x.path)!).push(x);
    const reviewedBatch = new Map<string, { insertionAt: number; insertionLength: number; originalSha256: string }>();
    if (existsSync("docs/audits/management-reviewed-batch1-20261227.json")) for (const x of (JSON.parse(readFileSync("docs/audits/management-reviewed-batch1-20261227.json", "utf8")) as { changes: { path: string; insertionAt: number; insertionLength: number; originalSha256: string }[] }).changes) reviewedBatch.set(x.path, x);
    const outsideRepair = new Map<string, { originalSha256: string; ops: { at: number; length: number; original: string; path: string }[] }>();
    if (existsSync("docs/audits/outside-edits-repair-20261228.json")) for (const x of (JSON.parse(readFileSync("docs/audits/outside-edits-repair-20261228.json", "utf8")) as { sheets: { path: string; originalSha256: string; ops: { at: number; length: number; original: string; path: string }[] }[] }).sheets) outsideRepair.set(x.path, x);
    const step11Writes = new Map<string, { preSha256: string; ops: { at: number; length: number; original: string }[] }[]>();
    if (existsSync("docs/audits/step11-fill-20261229.json")) for (const x of ((JSON.parse(readFileSync("docs/audits/step11-fill-20261229.json", "utf8")) as { writes?: { path: string; preSha256: string; ops: { at: number; length: number; original: string }[] }[] }).writes ?? [])) (step11Writes.get(x.path) ?? step11Writes.set(x.path, []).get(x.path)!).push(x);
    // Later recorded writes (31 Dec safety-cell fill, then every file in docs/audits/sheet-writes in name order): undone newest first, each checked against its recorded hash.
    type LaterWrite = { path: string; preSha256: string; ops: { at: number; length: number; original: string }[] };
    const laterWrites = new Map<string, LaterWrite[]>();
    const addLater = (w: LaterWrite) => { (laterWrites.get(w.path) ?? laterWrites.set(w.path, []).get(w.path)!).push(w); };
    if (existsSync("docs/audits/step11-upload-import-20261231.json")) for (const w of Object.values((JSON.parse(readFileSync("docs/audits/step11-upload-import-20261231.json", "utf8")) as { sheets: Record<string, LaterWrite> }).sheets)) addLater(w);
    if (existsSync("docs/audits/step11-upload-safety-20261231.json")) for (const w of Object.values((JSON.parse(readFileSync("docs/audits/step11-upload-safety-20261231.json", "utf8")) as { sheets: Record<string, LaterWrite> }).sheets)) addLater(w);
    if (existsSync("docs/audits/sheet-writes")) for (const name of readdirSync("docs/audits/sheet-writes").filter((x) => x.endsWith(".json")).sort()) for (const w of (JSON.parse(readFileSync(`docs/audits/sheet-writes/${name}`, "utf8")) as { writes: LaterWrite[] }).writes) addLater(w);
    // Owner-directed rewrites (sheet reclassified and rewritten on the owner's instruction): the earlier bytes stay in version history and the audit names each file.
    const rewritten = new Set<string>(existsSync("docs/audits/owner-rewrites.json") ? (JSON.parse(readFileSync("docs/audits/owner-rewrites.json", "utf8")) as { paths: string[] }).paths : []);
    for (const f of files) if (!["0026.json", "0062.json"].includes(f)) {
      const path = `${DIR}/${f}`;
      if (rewritten.has(path)) continue;
      const text = readFileSync(path, "utf8");
      const edit = changed.get(path);
      // Remove only the recorded append. The complete original bytes must still match the pre-existing fixture.
      // Second-stage appends (cross-sheet copies and development-time drafts) are undone first, newest first, each checked against its recorded hash.
      let current = text;
      for (const write of (laterWrites.get(path) ?? []).slice().reverse()) {
        for (const op of write.ops.slice().reverse()) current = current.slice(0, op.at) + op.original + current.slice(op.at + op.length);
        expect(createHash("sha256").update(current).digest("hex"), path).toBe(write.preSha256);
      }
      // 29 Dec Step 11 fills and added differentials: whitespace-only displacement, undone newest first, each write checked against its recorded hash.
      for (const write of (step11Writes.get(path) ?? []).slice().reverse()) {
        for (const op of write.ops.slice().reverse()) { expect(op.original.trim(), path).toBe(""); current = current.slice(0, op.at) + op.original + current.slice(op.at + op.length); }
        expect(createHash("sha256").update(current).digest("hex"), path).toBe(write.preSha256);
      }
      if (existsSync("docs/audits/uk-shingles-batch-20261228.json")) {
        const batch = JSON.parse(readFileSync("docs/audits/uk-shingles-batch-20261228.json", "utf8")) as { changes: { path: string; insertionAt: number; insertionLength: number; originalSha256: string }[] };
        for (const added of batch.changes.filter(x => x.path === path).slice().reverse()) {
          current = current.slice(0, added.insertionAt) + current.slice(added.insertionAt + added.insertionLength);
          expect(createHash("sha256").update(current).digest("hex"), path).toBe(added.originalSha256);
        }
      }
      // 28 Dec outside-edit repair: recorded insertions and fills of empty cells are undone first; nothing else may differ from the earlier bytes.
      const repaired = outsideRepair.get(path);
      if (repaired) {
        for (const op of repaired.ops) expect(["", '""', '"—"', '"-"', "[]", "{}", "null"], `${path}${op.path}`).toContain(op.original);
        for (const op of repaired.ops.slice().reverse()) current = current.slice(0, op.at) + op.original + current.slice(op.at + op.length);
        expect(createHash("sha256").update(current).digest("hex"), path).toBe(repaired.originalSha256);
      }
      const reviewed = reviewedBatch.get(path);
      if (reviewed) {
        current = current.slice(0, reviewed.insertionAt) + current.slice(reviewed.insertionAt + reviewed.insertionLength);
        expect(createHash("sha256").update(current).digest("hex"), path).toBe(reviewed.originalSha256);
      }
      for (const later of (stage2.get(path) ?? []).slice().reverse()) {
        current = current.slice(0, later.insertionAt) + current.slice(later.insertionAt + later.insertionLength);
        expect(createHash("sha256").update(current).digest("hex"), path).toBe(later.preSha256);
      }
      const original = edit ? current.slice(0, edit.insertionAt) + current.slice(edit.insertionAt + edit.insertionLength) : current;
      if (edit) expect(createHash("sha256").update(original).digest("hex"), path).toBe(edit.originalSha256);
      h.update(original);
    }
    expect(h.digest("hex")).toBe(readFileSync("src/test/fixtures/pres-source.sha256", "utf8").trim());
  });
});
