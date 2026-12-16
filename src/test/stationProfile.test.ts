import { describe, expect, it } from "vitest";
import { stationForProfile } from "@/lib/stationProfile";
import type { CceStation, RubricItem } from "@/lib/exam-types";

const row = (criterion: string, group = "Case step"): RubricItem => ({ criterion, marks: 1, detail: "", group });
const station = (checklist: RubricItem[]): CceStation => ({
  id: "practice-1", title: "Practice", mode: "discussion", domain: "General practice", difficulty: "Difficult", exams: ["MRCGP"],
  brief: "A patient attends for a consultation.", candidateTasks: ["Take a history"], patientPrompts: [], checklist,
  criticalErrors: "", modelAnswer: "", illustration: null, atlasLink: null,
});

describe("profile-specific station presentation", () => {
  it("uses case-specific CCE anchors instead of adding four generic domains", () => {
    const out = stationForProfile(station([row("Explore the patient's main symptom"), row("Communication & Consultation Skills", "Overall competency domains")]), "fracgp-cce");
    expect(out.checklist.map((c) => c.criterion)).toEqual(["Explore the patient's main symptom"]);
  });
  it("groups SCA practice feedback under exactly the three official domains", () => {
    const out = stationForProfile(station([
      row("Explore the patient's ideas and concerns", "History"),
      row("Interpret the investigation result", "Investigations"),
      row("Agree safe follow-up", "Management"),
      row("Communication & Consultation Skills", "Overall competency domains"),
    ]), "mrcgp-sca");
    expect(new Set(out.checklist.map((c) => c.group))).toEqual(new Set([
      "Data gathering and diagnosis", "Clinical management and medical complexity", "Relating to others",
    ]));
    expect(out.checklist.some((c) => c.criterion === "Communication & Consultation Skills")).toBe(false);
  });
  it("labels each StAMPS task with its official management scoring area", () => {
    const out = stationForProfile(station([row("Initial rural management", "Task 1"), row("Retrieval and transfer", "Task 3")]), "facrrm-stamps");
    expect(out.checklist.map((c) => c.group)).toEqual([
      "Management in the rural-remote context – question 1", "Management in the rural-remote context – question 3",
    ]);
  });
});
