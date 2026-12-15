import { describe, expect, it } from "vitest";
import { reviewFlags } from "@/lib/examReviewFlags";
const long = Array(50).fill("word").join(" ");
const opts = ["Alpha one", "Bravo two", "Charlie 3", "Delta four", "Echo five"];
describe("exam review flags", () => {
  it("clean MCQ is not flagged", () => { expect(reviewFlags("mcq", { sid: "a", level: "", scenario: long, options: opts, correct_index: 0 })).toEqual([]); });
  it("flags short MCQ scenario and choice-fix mark", () => {
    const f = reviewFlags("mcq", { sid: "a", level: "", scenario: "One line.", options: opts, correct_index: 0, needs_option_fix: true });
    expect(f).toContain("Scenario too short"); expect(f).toContain("Choices need fixing");
  });
  it("flags EMQ with too few cases", () => { expect(reviewFlags("emq", { sid: "e", level: "", options: Array(12).fill("x"), vignettes: [{ stem: long }] })).toContain("Fewer than 8 cases"); });
  it("flags KFP with too few options", () => { expect(reviewFlags("kfp", { sid: "k", level: "", scenario: long, options: ["a", "b"] })).toContain("Fewer than 8 options"); });
});
