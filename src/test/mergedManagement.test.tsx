import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children?: ReactNode }) => <a>{children}</a>, useHydrated: () => true }));
vi.mock("@/lib/owner", () => ({ useAllOverrides: () => ({ data: [] }) }));
import { completeDiagnosticRows, mergeManagement, treatmentMatches } from "@/lib/mergedManagement";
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
  it.each([26, 62, 93, 100])("keeps old treatment text, nine columns and consecutive later step labels on sheet %s", n => {
    const p = JSON.parse(readFileSync(`src/data/pres/${String(n).padStart(4, "0")}.json`, "utf8"));
    const html = renderToStaticMarkup(<MasterSheet p={{ ...p, number: n }} />);
    const dom = new DOMParser().parseFromString(html, "text/html");
    const merged = dom.querySelector('[data-step="11"]')!;
    expect(merged).not.toBeNull();
    expect(merged.querySelectorAll(".cp-merged-management thead tr")[0]?.children).toHaveLength(9);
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
    for (const edit of audit.changes) {
      const p = JSON.parse(readFileSync(edit.path, "utf8"));
      const additions = p.conditionMgmt.slice(edit.originalCount);
      expect(additions, edit.path).toHaveLength(edit.added);
      for (const t of additions) {
        const index = Number(/\[(\d+)\]/.exec(t.managementSource)?.[1]);
        const original = p.template.ddxRows[index];
        expect(t.initialManagement, edit.path).toBe(original.management);
        expect(t.condition, edit.path).toBe(original.condition);
        expect(original.tier).not.toBe("masquerade");
        expect(t.medicines).toBe("");
        checked++;
      }
    }
    expect(checked).toBe(audit.changes.reduce((total, change) => total + change.added, 0));
    expect(checked).toBeGreaterThan(0);
  });
});