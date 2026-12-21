import { describe, expect, it } from "vitest";
import { caseFileMaterials, casePrompts, groupMaterials, hasEvidence, missedAreas, sampHints, sooPoints } from "@/lib/caseMaterials";
import { stationMaterialAudit } from "../../scripts/audit-station-materials";

describe("Materials panel and case-based prompts for CBD, PESCI, SOO and SAMP", () => {
  it("fills every case from its own text and never leaks a title or marking point into a prompt", () => {
    const audit = stationMaterialAudit();
    for (const bank of ["cbd", "pesci", "soo", "samp"]) {
      const r = audit[bank]!;
      expect(r.cases).toBeGreaterThan(0);
      expect(r.withMaterials).toBe(r.cases);
      expect(r.withThreePrompts).toBe(r.cases);
      expect(r.leaks).toEqual([]);
    }
    expect(audit["cbd"]!.cases).toBe(174);
    expect(audit["soo"]!.cases).toBe(450);
    expect(audit["samp"]!.cases).toBe(450);
  });
  it("uses only sentences present in the case, and drops questions and role-player lines", () => {
    const text = "Tom is a 54-year-old farmer. BP 150/90 and pulse 88. What would you do first? If asked, the patient says he drinks daily. He takes metformin.";
    const groups = groupMaterials(text);
    const lines = groups.flatMap((g) => g.lines);
    expect(lines.every((l) => text.includes(l))).toBe(true);
    expect(lines.join(" ")).not.toMatch(/What would you|If asked/);
    expect(groups.map((g) => g.heading)).toEqual(["Patient record", "Observations", "Current medicines and allergies"]);
    expect(hasEvidence(groups)).toBe(true);
  });
  it("releases a task's material only once that task is reached", () => {
    const c = { context: "Rural clinic.", patient: "A 30-year-old woman.", complaint: "", tasks: [{ material: [] }, { material: ["HbA1c 9.1%"] }] };
    expect(caseFileMaterials(c, -1).some((g) => g.heading.startsWith("Task"))).toBe(false);
    expect(caseFileMaterials(c, 0).some((g) => g.heading.startsWith("Task"))).toBe(false);
    expect(caseFileMaterials(c, 1).find((g) => g.heading === "Task 2 material")?.lines).toEqual(["HbA1c 9.1%"]);
  });
  it("keeps a written prompt first and points to the missed area without the answer", () => {
    const points = ["Cease metformin because eGFR is 26", "Arrange urgent transfer for suspected osteomyelitis"];
    const prompts = casePrompts({ authored: ["What worries you about her kidneys?"], points, answer: "" });
    expect(prompts).toHaveLength(3);
    expect(prompts[0]).toBe("What worries you about her kidneys?");
    expect(prompts.join(" ")).not.toMatch(/metformin|eGFR|osteomyelitis/i);
    expect(prompts[2]).toMatch(/urgently or escalate/);
    expect(casePrompts({ authored: ["a", "b", "c", "d"], points })).toEqual(["a", "b", "c", "d"]);
  });
  it("flags only areas the answer has not covered", () => {
    const points = ["Cease metformin because eGFR is 26"];
    expect(missedAreas(points, "I would cease metformin given the eGFR")).toEqual([]);
    expect(missedAreas(points, "I would take a history")).toEqual(["treatment"]);
  });
  it("labels SAMP prompts as study hints and reads SOO marking points from the rubric", () => {
    expect(sampHints("Select up to 4 immediate management steps.", "RR 38/min.", 4).every((h) => h.startsWith("Study hint"))).toBe(true);
    expect(sooPoints("rating scale: 0: Not demonstrated\n1: Partly\ndomains: domain: Communication\nmaximum marks: 3\nobservable behaviours: Elicits fear about exercise")).toEqual(["Elicits fear about exercise"]);
  });
});
