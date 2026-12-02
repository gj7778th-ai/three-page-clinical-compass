import { describe, it, expect } from "vitest";
import { stationMaterial } from "@/lib/stationMaterial";
describe("station material", () => {
  it("labels BP diary, medication list and results", () => {
    const m = stationMaterial("Home BP diary: 152/94, 148/92\nCurrent medications: perindopril 5 mg daily\nFBC normal; HbA1c 8.1%");
    expect(m.map((x) => x.label)).toEqual(["BP diary", "Medication list", "Results"]);
  });
  it("never releases role-player text", () => {
    expect(stationMaterial("Role-player: if asked about alcohol, admit 6 drinks a day")).toEqual([]);
  });
});
import { caseMaterial } from "@/lib/stationMaterial";
describe("case material", () => {
  it("offers medicines and results from the case text", () => {
    const m = caseMaterial("Mr Lee, 64. Current medications: metformin 1 g bd. HbA1c 8.4% last month.");
    expect(m.map((x) => x.label)).toEqual(expect.arrayContaining(["Medication list", "Results"]));
  });
});
