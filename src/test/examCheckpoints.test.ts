import { describe, it, expect } from "vitest";
// @ts-expect-error plain ESM script
import { pending, record, topicOf, MAX_TRIES } from "../../scripts/exam-checkpoints.mjs";

describe("exam-writing checkpoints", () => {
  const topics = ["Asthma", "Gout", "Syncope"];
  it("skips a finished topic", () => {
    const cp = record({}, "amc", "mcq", "Gout", true);
    expect(pending(cp, "amc", "mcq", topics)).toEqual(["Asthma", "Syncope"]);
  });
  it("retries a failed topic at most three times", () => {
    let cp = {};
    for (let i = 0; i < MAX_TRIES; i++) cp = record(cp, "amc", "mcq", "Asthma", false);
    expect(MAX_TRIES).toBe(3);
    expect(pending(cp, "amc", "mcq", topics)).not.toContain("Asthma");
  });
  it("resumes at the next topic after a mid-run stop", () => {
    const cp = record({}, "ccfp", "osce", "Asthma", true);
    expect(pending(cp, "ccfp", "osce", topics)[0]).toBe("Gout");
  });
  it("reads the topic back from a saved draft", () => {
    expect(topicOf("this exam topic (write an original case; do not copy wording): Gout. Style: X")).toBe("Gout");
  });
});
