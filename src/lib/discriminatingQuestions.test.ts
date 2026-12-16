import { describe, it, expect } from "vitest";
import { mergeDiscriminatingQuestions } from "./discriminatingQuestions";
describe("mergeDiscriminatingQuestions", () => {
  it("accepts opening questions stored as plain strings", () => {
    const rows = mergeDiscriminatingQuestions({ number: 992, presentation: "custody", openingQuestions: ["What medicines do you take?"] } as never);
    expect(rows.some((r) => r.question === "What medicines do you take?")).toBe(true);
  });
});
