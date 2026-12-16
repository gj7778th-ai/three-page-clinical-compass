import { describe, it, expect } from "vitest";
import { procedureCategory, dedupeAtlas, type AtlasEntry } from "@/lib/procedureAtlas";
const e = (code: string, title: string, stub = false) => ({ code, title, slug: code, section: "", summary: "", stub }) as unknown as AtlasEntry;
describe("Part 4 grouping", () => {
  it("anaesthetic sheets are not aesthetic", () => expect(procedureCategory(e("FPM 138", "Administer a spinal anaesthetic"))).toBe("ed"));
  it("vasectomy is male reproductive", () => expect(procedureCategory(e("DET 024", "Vasectomy"))).toBe("male"));
  it("botulinum is aesthetic", () => expect(procedureCategory(e("X 1", "Botulinum toxin for glabellar lines"))).toBe("aesthetic"));
  it("aesthetic batch pages stay in Aesthetic even when the title names a body part", () => expect(procedureCategory({ title: "Lower Blepharoplasty", section: "aesthetic" })).toBe("aesthetic"));
  it("keeps the written sheet over its outline twin", () => {
    const out = dedupeAtlas([e("Procedure 015", "Office spirometry", true), e("FPM 026", "Do office spirometry")]);
    expect(out.map((x) => x.code)).toEqual(["FPM 026"]);
  });
  it("never merges two different flaps from the same atlas", () => {
    expect(dedupeAtlas([e("Sheet 013", "Bilateral Advancement Flap (H-Flap)"), e("Sheet 014", "Modified Bilateral Advancement Flap")]).length).toBe(2);
  });
});
