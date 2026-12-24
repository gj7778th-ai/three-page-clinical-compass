import { readdirSync, readFileSync, writeFileSync } from "node:fs";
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

import { MixedSheet } from "@/components/MixedSheet";
import { ModifiedPresentation, ClinicalModules } from "@/components/ModifiedPresentation";
import { AdminSheets } from "@/components/AdminSheets";
import { MIXED_GROUPS, SAFEGUARDING_GROUP, isMixedSheet, mixedGroup } from "@/lib/mixedSheets";
import { usesMasterTemplate } from "@/lib/masterTemplate";
import { isWorkMentalHealth } from "@/lib/workInjury";
import { classifyPresentation } from "@/lib/presentationClassification";
import { adminKind } from "@/lib/nonClinical";
import { KEEP_ORIGINAL } from "@/lib/keepOriginal";
import type { Presentation } from "@/lib/presentations";

const DIR = "src/data/pres";
const sheets = readdirSync(DIR).filter((f) => f.endsWith(".json")).sort().map((f) => { const p = JSON.parse(readFileSync(`${DIR}/${f}`, "utf8")); p.number ??= Number(f.slice(0, 4)); return p as Presentation & Record<string, unknown>; });
const norm = (s: string) => s.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
const textOf = (html: string) => norm(html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&nbsp;/g, " "));
function leaves(v: unknown, path: string, out: [string, string][]) {
  if (typeof v === "string") { if (v.trim()) out.push([path, v]); return; }
  if (Array.isArray(v)) { v.forEach((x) => leaves(x, path, out)); return; }
  if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) leaves(x, path ? `${path}.${k}` : k, out);
}
/** The layout each sheet had before the mixed layout. */
function previous(p: Presentation) {
  const category = classifyPresentation(p);
  if (category === "B" || (category === "C" && p.professionalSections?.length)) return <ModifiedPresentation p={p} />;
  return <><ClinicalModules p={p} /><AdminSheets p={p} kind={adminKind(p.number, p.presentation) ?? "ethical"} /></>;
}

describe("mixed clinical and administrative sheets", () => {
  it("lists each hand-checked sheet once and covers the owner's examples", () => {
    const all = Object.values(MIXED_GROUPS).flat();
    expect(new Set(all).size).toBe(all.length);
    for (const n of [2589, 1401, 527]) expect(isMixedSheet(sheets.find((p) => p.number === n)!), `sheet ${n}`).toBe(true);
    for (const n of all) expect(sheets.some((p) => p.number === n), `sheet ${n} exists`).toBe(true);
  });
  it("leaves P1, keep-original, mental health and ethical-dilemma sheets alone", () => {
    for (const p of sheets) if (usesMasterTemplate(p) || KEEP_ORIGINAL.has(p.number) || p.mentalHealthAssessment) expect(isMixedSheet(p), `sheet ${p.number}`).toBe(false);
    for (const n of [1356, 1358, 1357]) expect(isMixedSheet(sheets.find((p) => p.number === n)!), `sheet ${n}`).toBe(false);
  });
  it("adds the remaining report and clearance sheets", () => {
    for (const n of [1004, 1014, 1403, 1420, 1412, 1417, 1419, 2593, 2755, 1423, 1424]) expect(isMixedSheet(sheets.find((p) => p.number === n)!), `sheet ${n}`).toBe(true);
  });
  it("shows physical and mental state examination on safeguarding sheets, safety first", () => {
    const sg = sheets.filter((p) => mixedGroup(p) === SAFEGUARDING_GROUP);
    expect(sg.length).toBe(34);
    for (const n of [1219, 1221, 1316, 1668, 1676, 2607, 1646]) expect(sg.some((p) => p.number === n), `sheet ${n}`).toBe(true);
    const p = sg.find((x) => x.number === 1219)!;
    const html = renderToStaticMarkup(<MixedSheet p={p} />).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    expect(html.indexOf("Immediate safety and emergency features")).toBeLessThan(html.indexOf("Setting, confidentiality and consent"));
    expect(html).toContain("History of non-fatal strangulation with loss of consciousness");
    expect(html).toContain("Inspect for circumferential ligature marks");
    expect(html.indexOf("Mental state examination")).toBeLessThan(html.indexOf("Evaluate cranial nerves, speech clarity"));
    expect(html).not.toContain("SOCRATES");
    for (const x of sg) for (const e of x.examination ?? []) if (e.detail && e.detail.length >= 8) expect(textOf(renderToStaticMarkup(<MixedSheet p={x} />)).includes(norm(e.detail)), `sheet ${x.number}`).toBe(true);
  }, 120_000);
  it("gives a sheet without a written pathway one assembled from its own actions and follow-up", () => {
    const p = sheets.find((x) => x.number === 1389)!;
    expect(p.pathway?.length ?? 0).toBe(0);
    const html = renderToStaticMarkup(<MixedSheet p={p} />);
    expect(html).toContain("Assembled in order from this sheet");
    expect(html).toContain("Decision pathway");
  });
  it("keeps every statement of the previous layout and shows the sheet's clinical content", () => {
    const failures: Record<string, number[]> = {}; const failing = new Set<number>(); const groups: Record<string, number[]> = {}; let hiddenBefore = 0;
    for (const p of sheets) {
      const g = mixedGroup(p); if (!g) continue;
      (groups[g] ??= []).push(p.number);
      let html = "", before = "";
      try { html = textOf(renderToStaticMarkup(<MixedSheet p={p} />)); } catch (e) { (failures[`render: ${(e as Error).message.slice(0, 90)}`] ??= []).push(p.number); failing.add(p.number); continue; }
      try { before = textOf(renderToStaticMarkup(previous(p))); } catch (e) { (failures[`old render: ${(e as Error).message.slice(0, 90)}`] ??= []).push(p.number); failing.add(p.number); continue; }
      const out: [string, string][] = []; leaves(p, "", out);
      for (const [path, s] of out) { const k = norm(s); if (k.length < 8 || /(^|\.)activatedModules$|^triage\.abcde\.label$/.test(path)) continue; if (isWorkMentalHealth(p.number) && path.startsWith("triage.abcde")) continue; /* owner rule: no ABCDE on mental health presentations */ if (before.includes(k) && !html.includes(k)) { (failures[path] ??= []).push(p.number); failing.add(p.number); } }
      const exam = (p.examination ?? []).map((e) => norm(e.detail ?? "")).filter((k) => k.length >= 8);
      for (const k of exam) expect(html.includes(k), `sheet ${p.number} examination shown`).toBe(true);
      if (exam.some((k) => !before.includes(k))) hiddenBefore += 1;
    }
    writeFileSync("/tmp/mixed-report.json", JSON.stringify({ groups, hiddenBefore, failingSheets: [...failing], byField: Object.fromEntries(Object.entries(failures).map(([k, v]) => [k, { count: v.length, sample: [...new Set(v)].slice(0, 8) }])) }, null, 1));
    expect([...failing]).toEqual([]);
  }, 300_000);
});
