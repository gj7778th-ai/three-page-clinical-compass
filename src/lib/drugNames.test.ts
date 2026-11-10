import { describe, it, expect } from "vitest";
import { isDrugName } from "./drugNames";

describe("isDrugName", () => {
  it.each(["furosemide", "Maltofer", "rituximab", "semaglutide", "spironolactone", "hydroxychloroquine", "paracetamol"])("detects %s", (w) => {
    expect(isDrugName(w)).toBe(true);
  });
  it.each(["patient", "monitor", "routine", "someone", "examination"])("ignores %s", (w) => {
    expect(isDrugName(w)).toBe(false);
  });
});
