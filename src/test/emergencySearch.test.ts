import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { emergencySearch, RESUS_SHORTCUTS, type EmgEntry } from "@/lib/emergencySearch";

const index = JSON.parse(readFileSync("public/emergency/index.json", "utf8")) as EmgEntry[];
const ids = (q: string, c = "") => emergencySearch(index, q, c).map((e) => e.id);

describe("emergency index (Part 2)", () => {
  it("lists 213 sheets, EMG-001 to EMG-213, each with a packaged file", () => {
    expect(index.length).toBe(213);
    index.forEach((e, i) => {
      expect(e.id).toBe(`EMG-${String(i + 1).padStart(3, "0")}`);
      expect(existsSync(`public/emergency/${e.id}.json`)).toBe(true);
    });
  });
  it("every sheet file matches its index entry and still carries the unreviewed status", () => {
    for (const e of index) {
      const s = JSON.parse(readFileSync(`public/emergency/${e.id}.json`, "utf8")) as { id: string; title: string; category: string; review?: string };
      expect([s.id, s.title, s.category]).toEqual([e.id, e.title, e.category]);
      expect(s.review).toMatch(/^AI-drafted(?:, unreviewed|; targeted (?:resuscitation|cardiovascular|respiratory|haemorrhage and shock|sepsis(?: and serious infection[s]?)?|infection and sepsis) safety review, clinician verification pending)$/i);
    }
  });
  it("every resuscitation shortcut points at a written sheet", () => {
    for (const s of RESUS_SHORTCUTS) expect(index.find((e) => e.id === s.id)?.written).toBe(true);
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
