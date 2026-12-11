import { describe, it, expect } from "vitest";
import { COURSES, isAtlasPrice, courseForTitle } from "@/lib/courses";
describe("course subscriptions", () => {
  it("uses the owner's yearly prices", () => {
    expect(Object.fromEntries(COURSES.map((c) => [c.title, c.priceAud]))).toEqual({ "Cannabis Medicine Course": 300, "Functional & Integrative Medicine Course": 300, "ECG Course": 50, "Teleconsultation Skills Course": 100 });
  });
  it("course plans never unlock GP Atlas", () => {
    for (const c of COURSES) expect(isAtlasPrice(c.priceId)).toBe(false);
    expect(isAtlasPrice("introductory_yearly")).toBe(true);
  });
  it("GP Atlas card has no course price", () => { expect(courseForTitle("GP Atlas")).toBeUndefined(); });
});
