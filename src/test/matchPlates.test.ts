import { describe, it, expect } from "vitest";
// @ts-expect-error plain JS script
import { matchPlates } from "../../scripts/match-plates.mjs";
const plates = [
  { sha256: "a", url: "/a", title: "Herpes Zoster Ophthalmicus", group: "05_Ophthalmology_and_ENT" },
  { sha256: "b", url: "/b", title: "Dislocated Hip Replacement", group: "01_Radiology_and_Ultrasound" },
  { sha256: "c", url: "/c", title: "ECG Lead Placement Guide", group: "08_x" },
];
const sheet = (n: number, title: string, ddx: string) => ({ n, title, ddx: new Set(ddx.split(" ")) });
describe("picture links", () => {
  it("links shingles plate to shingles sheet", () => {
    expect(matchPlates(plates, [sheet(1, "I have herpes zoster", "herpe zoster")])[1][0].sha256).toBe("a");
  });
  it("does not link on generic words like replacement", () => {
    expect(matchPlates(plates, [sheet(2, "I want nicotine replacement", "replacement")])[2]).toBeUndefined();
  });
  it("never links procedure plates or admin sheets", () => {
    expect(matchPlates(plates, [sheet(3, "ECG lead placement guide", "placement")])[3]).toBeUndefined();
    expect(matchPlates(plates, [sheet(4, "I need help with herpes zoster forms", "herpe zoster")])[4]).toBeUndefined();
  });
});
