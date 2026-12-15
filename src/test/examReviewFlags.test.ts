import { describe, it, expect } from "vitest";
import { auditItem, reviewFlags, reviewStatus, humanReview, statedSelectCount, answerLeaks } from "@/lib/examReviewFlags";
const long = Array(60).fill("word").join(" ");
const opts = ["Alpha option", "Bravo option", "Charlie option", "Delta option", "Echo option"];
const codes = (f: Parameters<typeof auditItem>[0], it: Record<string, unknown>) => auditItem(f, { sid: "a", level: "", ...it }).map((x) => x.code);
describe("exam review flags", () => {
  it("flags short MCQ and option fix", () => {
    const f = reviewFlags("mcq", { sid: "a", level: "", scenario: "One line.", options: opts, correct_index: 0, needs_option_fix: true });
    expect(f).toContain("Scenario too short"); expect(f).toContain("Choices need fixing");
  });
  it("flags an MCQ key that contradicts its own answer text or notes", () => {
    expect(codes("mcq", { scenario: long, options: opts, correct_index: 0, answer_text: "Charlie option", explanation: "x" })).toContain("key-answer-text");
    expect(codes("mcq", { scenario: long, options: opts, correct_index: 0, explanation: "x", option_by_option_v4: ["Incorrect: a", "Correct: b", "Incorrect: c", "Incorrect: d", "Incorrect: e"] })).toContain("key-notes");
    expect(codes("mcq", { scenario: long, options: opts, correct_index: 7, explanation: "x" })).toContain("key-range");
  });
  it("checks KFP indices and the stated number to select", () => {
    const o = Array.from({ length: 8 }, (_, i) => `Choice ${i}`);
    expect(statedSelectCount("Select up to 3 management steps.")).toBe(3);
    expect(codes("kfp", { scenario: long, task: "Select 3 steps.", options: o, correct_indices: [0, 1] })).toContain("count-mismatch");
    expect(codes("kfp", { scenario: long, task: "Select 2 steps.", options: o, correct_indices: [1, 1] })).toContain("dup-key");
    expect(codes("kfp", { scenario: long, task: "Select 2 steps.", options: o, correct_indices: [1, 9] })).toContain("key-range");
    const clean = codes("kfp", { scenario: long, task: "Select 2 steps.", options: o, correct_indices: [1, 2] });
    for (const c of ["count-mismatch", "dup-key", "key-range", "no-count"]) expect(clean).not.toContain(c);
  });
  it("checks EMQ keys and counts", () => {
    const o = Array.from({ length: 12 }, (_, i) => `Option ${i}`);
    expect(reviewFlags("emq", { sid: "e", level: "", options: o, vignettes: [{ stem: long, answer_index: 0 }] })).toContain("Fewer than 8 cases");
    expect(codes("emq", { options: o, vignettes: [{ stem: long, answer_index: 12 }] })).toContain("key-range");
    expect(codes("emq", { options: o, vignettes: [{ stem: long, answer_index: 1, answer_text: "Option 5" }] })).toContain("key-answer-text");
  });
  it("spots an answer given away in the stem", () => {
    expect(answerLeaks("She has acute angle closure glaucoma today.", "Acute angle-closure glaucoma")).toBe(true);
    expect(answerLeaks("She has a painful red eye.", "Acute angle-closure glaucoma")).toBe(false);
  });
  it("flags stations with no marking guide and StAMPS without three questions", () => {
    expect(codes("cce", { brief: long, candidate_tasks: ["Take a history"] })).toContain("no-guide");
    expect(codes("stamps", { scenario: long + " rural", tasks: ["Timing: 7 minutes", "Q1", "Q2", "Q3"], examiner_essentials: "retrieval" })).toContain("task-not-question");
    expect(codes("stamps", { scenario: long + " rural", tasks: ["Q1", "Q2"], examiner_essentials: "retrieval" })).toContain("stamps-count");
  });
  it("never treats passing the automated checks as expert review", () => {
    expect(reviewStatus([])).toBe("checks-passed");
    expect(humanReview({ sid: "a", level: "" })).toBe("Pending expert review");
  });
});
