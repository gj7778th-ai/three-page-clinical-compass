import { describe, it, expect } from "vitest";
import { clinicalQuickLook, stepwiseQuickLook } from "./quickLook";

describe("quick look", () => {
  it("clinical card lists common and rarer causes, questions and tests", () => {
    const rows = clinicalQuickLook({
      differentials: { common: ["A"], lessCommon: ["B"], rare: ["C"] },
      discriminators: [{ question: "Fever?" }],
      investigations: [{ test: "FBC", detail: "anaemia" }],
    });
    expect(rows.map((r) => r.title)).toEqual(["Common causes", "Rarer causes", "Key questions to ask", "Must-do investigations"]);
    expect(rows[1]!.items).toEqual(["B", "C"]);
  });
  it("non-clinical card gives numbered steps", () => {
    expect(stepwiseQuickLook("certificate").steps.length).toBeGreaterThan(2);
  });
});
