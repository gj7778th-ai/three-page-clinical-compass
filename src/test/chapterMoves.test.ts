import { describe, it, expect } from "vitest";
import { presentationChapters, catalogueIdForP } from "@/lib/chapters";
import numbers from "@/data/presentation-numbers.json";
const home = (n: number) => presentationChapters.find((c) => c.items.some((i) => i.n === n))?.name;
describe("chapter moves", () => {
  it("has no General & Undifferentiated chapter", () => {
    expect(presentationChapters.some((c) => c.name === "General & Undifferentiated")).toBe(false);
  });
  it("puts weight loss (#5) and lost appetite (#18) in Digestive System", () => {
    expect(home(5)).toBe("Digestive System");
    expect(home(18)).toBe("Digestive System");
  });
  it("keeps P numbers of moved sheets", () => {
    const seq = presentationChapters.flatMap((c) => c.items).find((i) => i.n === 5)?.seq;
    expect(seq).toBe((numbers as Record<string, number>)["5"]);
  });
  it("opens a sheet by its P number", () => {
    const p = (numbers as Record<string, number>)["7"];
    expect(catalogueIdForP(`P${p}`)).toBe(7);
    expect(catalogueIdForP("7")).toBeUndefined();
  });
});
