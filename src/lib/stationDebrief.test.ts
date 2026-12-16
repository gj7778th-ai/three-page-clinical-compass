import { describe, it, expect } from "vitest";
import { debriefHits } from "./stationDebrief";
describe("station debrief", () => {
  it("detects safety-netting in answers", () => { expect(debriefHits("Return if worse; review in 2 days").find((h) => h.area.startsWith("Managing"))!.hit).toBe(true); });
  it("misses cultural safety when absent", () => { expect(debriefHits("prescribe amoxicillin").find((h) => h.area === "Cultural safety")!.hit).toBe(false); });
});
