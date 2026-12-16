import { describe, it, expect } from "vitest";
import { bulkTarget, cleanTitle } from "@/lib/bulkPictures";
describe("bulk pictures", () => {
  it("routes P-numbered files to their sheet", () => expect(bulkTarget("P0026_ecg.jpg", "/clinical-plates")).toBe("/p/26"));
  it("uses the default otherwise", () => expect(bulkTarget("rash.png", "/signs")).toBe("/signs"));
  it("cleans titles", () => expect(cleanTitle("P1401_Erythema_migrans (2).png")).toBe("Erythema migrans"));
});
