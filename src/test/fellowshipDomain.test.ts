import { describe, it, expect } from "vitest";
import { fellowshipDomain, domainScores } from "@/lib/examPractice";
describe("fellowship domains", () => {
  it("sorts checklist lines into domains", () => {
    expect(fellowshipDomain("Explains diagnosis in plain language")).toBe("Communication & consultation skills");
    expect(fellowshipDomain("Requests urgent MRI")).toBe("Clinical information gathering & interpretation");
    expect(fellowshipDomain("diagnosis")).toBe("Diagnosis, decision-making & reasoning");
  });
  it("scores each domain from ticked rows", () => {
    expect(domainScores([{ criterion: "Requests MRI", marks: 2 }, { criterion: "Takes history", marks: 2 }], [0])).toEqual({ "Clinical information gathering & interpretation": 0.5 });
  });
});
