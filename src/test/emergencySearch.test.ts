import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { emergencySearch, visibleEmergencies, RESUS_SHORTCUTS, type EmgEntry } from "@/lib/emergencySearch";

const index = JSON.parse(readFileSync("public/emergency/index.json", "utf8")) as EmgEntry[];
const ids = (q: string, c = "") => emergencySearch(index, q, c).map((e) => e.id);

describe("emergency index (Part 2)", () => {
  it("lists 255 sheets, EMG-001 to EMG-255, each with a packaged file", () => {
    expect(index.length).toBe(255);
    index.forEach((e, i) => {
      expect(e.id).toBe(`EMG-${String(i + 1).padStart(3, "0")}`);
      expect(existsSync(`public/emergency/${e.id}.json`)).toBe(true);
    });
  });
  it("every sheet file matches its index entry and still carries the unreviewed status", () => {
    for (const e of index) {
      const s = JSON.parse(readFileSync(`public/emergency/${e.id}.json`, "utf8")) as { id: string; title: string; category: string; review?: string };
      expect([s.id, s.title, s.category]).toEqual([e.id, e.title, e.category]);
      expect(s.review).toBe("AI-drafted, unreviewed");
    }
  });
  it("every resuscitation shortcut points at a written sheet", () => {
    for (const s of RESUS_SHORTCUTS) expect(index.find((e) => e.id === s.id)?.written).toBe(true);
  });
});

describe("owner final list, 27 Dec 2026", () => {
  const cur = JSON.parse(readFileSync("scripts/emergency-curation.json", "utf8")) as { category: Record<string, string>; seeAlso: string[][] };
  const HIDDEN = [234, 235, 236, 237, 240, 241, 242, 243, 244, 245, 246, 248, 249, 250, 251, 252, 253, 255].map((n) => `EMG-${n}`);
  const KEPT = [...Array.from({ length: 20 }, (_, i) => `EMG-${214 + i}`), "EMG-238", "EMG-239", "EMG-247", "EMG-254"];
  it("keeps 24 medicine-related sheets under existing headings and no new heading remains", () => {
    const original = new Set(index.slice(0, 213).map((e) => e.category));
    expect(original.size).toBe(22);
    for (const e of index.slice(213)) expect(original.has(e.category)).toBe(true);
    expect(KEPT.length).toBe(24);
    expect(index.find((e) => e.id === "EMG-224")?.category).toBe("Toxicology & overdose");
    expect(index.find((e) => e.id === "EMG-220")?.category).toBe("Diabetic & metabolic");
    expect(index.find((e) => e.id === "EMG-233")?.category).toBe("Shock & bleeding");
    expect(index.find((e) => e.id === "EMG-222")?.category).toBe("Stroke & neurological");
    expect(index.find((e) => e.id === "EMG-239")?.category).toBe("Breathing difficulty");
    expect(index.find((e) => e.id === "EMG-247")?.category).toBe("Chest pain & cardiac");
  });
  it("readers do not see the 18 hidden sheets; the owner sees all 255 and no file is removed", () => {
    const overrides = HIDDEN.map((id) => ({ key: `emergency-${id}`, deleted: true }));
    const reader = visibleEmergencies(index, overrides, false).map((e) => e.id);
    expect(reader.length).toBe(237);
    for (const id of HIDDEN) { expect(reader).not.toContain(id); expect(existsSync(`public/emergency/${id}.json`)).toBe(true); }
    for (const id of KEPT) expect(reader).toContain(id);
    expect(visibleEmergencies(index, overrides, true).length).toBe(255);
  });
  it("overlapping sheets link to each other in both directions and never to a hidden sheet", () => {
    expect(index.find((e) => e.id === "EMG-224")?.seeAlso).toEqual(["EMG-037", "EMG-055"]);
    expect(index.find((e) => e.id === "EMG-037")?.seeAlso).toContain("EMG-224");
    expect(index.find((e) => e.id === "EMG-101")?.seeAlso).toEqual(["EMG-219"]);
    for (const id of cur.seeAlso.flat()) expect(HIDDEN).not.toContain(id);
  });
});

describe("emergency finder search", () => {
  it("finds a sheet by its number in any common form", () => {
    for (const q of ["EMG-005", "emg 5", "emg005", "5"]) expect(ids(q)).toEqual(["EMG-005"]);
    expect(ids("EMG-202")).toEqual(["EMG-202"]);
  });
  it("understands common bedside terms", () => {
    expect(ids("heart attack")).toContain("EMG-013");
    expect(ids("fit")).toContain("EMG-025");
    expect(ids("hypo")).toContain("EMG-027");
    expect(ids("dka")).toContain("EMG-028");
    expect(ids("od")).toContain("EMG-037");
    expect(ids("cva")).toContain("EMG-023");
    expect(ids("low sugar")).toContain("EMG-199");
    expect(ids("allergic reaction")).toContain("EMG-005");
    expect(ids("locked jaw")).toEqual(["EMG-203"]);
    expect(ids("tmj")).toContain("EMG-203");
    expect(ids("hip replacement")).toContain("EMG-204");
    expect(ids("patella")).toContain("EMG-206");
    expect(ids("broken bone")).toContain("EMG-132");
    expect(ids("splint")).toEqual(expect.arrayContaining(["EMG-132", "EMG-133", "EMG-207"]));
  });
  it("requires every typed word to match", () => {
    expect(ids("choking infant")).toEqual(expect.arrayContaining(["EMG-008", "EMG-060"]));
    expect(ids("choking infant")).not.toContain("EMG-007");
    expect(ids("zzzz")).toEqual([]);
  });
  it("limits results to the chosen category", () => {
    const r = emergencySearch(index, "", "Seizures");
    expect(r.length).toBe(6);
    expect(r.every((e) => e.category === "Seizures")).toBe(true);
  });
});
