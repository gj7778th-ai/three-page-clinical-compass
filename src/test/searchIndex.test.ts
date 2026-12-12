import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { searchTerms } from "@/lib/searchSuggestions";
const idx = JSON.parse(readFileSync("public/data/search-index.json", "utf8")) as { docs: { k: string; x: string }[]; exam: Record<string, string[]> };
const find = (q: string) => { const t = searchTerms(q); return idx.docs.filter((d) => t.some((w) => d.x.includes(w))); };
describe("Part 1 condition search", () => {
  it("a condition word finds presentations and guides or exam sheets", () => {
    const r = find("asthma");
    expect(r.some((d) => d.k === "p")).toBe(true);
    expect(r.some((d) => d.k !== "p")).toBe(true);
  });
  it("other names work: heart attack finds myocardial infarction sheets", () => {
    expect(find("heart attack").some((d) => d.k === "p" && d.x.includes("myocardial infarction"))).toBe(true);
  });
  it("counts Exam Studio questions", () => {
    expect(Object.values(idx.exam).some((xs) => xs.some((x) => x.includes("asthma")))).toBe(true);
  });
});
