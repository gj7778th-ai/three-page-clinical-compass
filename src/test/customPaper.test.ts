import { describe, expect, it } from "vitest";
import { customPaper, inArea } from "@/lib/examPractice";

describe("custom MCQ paper", () => {
  it("sets time at 1.4 minutes per question", () => {
    expect(customPaper(50).minutes).toBe(70);
    expect(customPaper(150).minutes).toBe(210);
    expect(customPaper(10).minutes).toBe(14);
  });
  it("filters to the chosen area", () => {
    const items = [{ sid: "a", topic: "Cardiology", level: "Moderate" }, { sid: "b", topic: "Paediatrics", level: "Moderate" }] as never[];
    expect(inArea(items, "Cardiology").map((i: { sid: string }) => i.sid)).toEqual(["a"]);
    expect(inArea(items).length).toBe(2);
  });
});
