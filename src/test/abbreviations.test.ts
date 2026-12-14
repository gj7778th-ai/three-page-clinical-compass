import { describe, it, expect } from "vitest";
import { expandText } from "@/lib/abbreviations";
describe("abbreviations in full", () => {
  it("expands the first use only", () => {
    const s = new Set<string>();
    expect(expandText("Order an ECG now. Repeat ECG later.", s)).toBe("Order an ECG (electrocardiogram) now. Repeat ECG later.");
  });
  it("leaves an already explained abbreviation alone", () => {
    expect(expandText("ACS (acute coronary syndrome) is likely", new Set())).toBe("ACS (acute coronary syndrome) is likely");
  });
});
