import { describe, it, expect } from "vitest";
import { evidenceFor } from "@/lib/evidence";
describe("evidence labels", () => {
  it("no made-up guideline label for unmatched topics", () => expect(evidenceFor("Pronator teres syndrome")).toBe(""));
});
