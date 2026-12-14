import { describe, it, expect } from "vitest";
import { toPoints } from "@/lib/stationPoints";
describe("toPoints", () => {
  it("splits semicolon run-ons", () => expect(toPoints("Ask about pain; check BP; refer")).toEqual(["Ask about pain", "check BP", "refer"]));
  it("splits inline numbering", () => expect(toPoints("1. Take history 2. Examine 3. Plan")).toEqual(["Take history", "Examine", "Plan"]));
  it("keeps a single sentence", () => expect(toPoints("Explains diagnosis clearly")).toEqual(["Explains diagnosis clearly"]));
});
