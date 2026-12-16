import { describe, expect, it } from "vitest";
import { buildChecklist, markStation, parseLiteral, stagedPrompt } from "@/lib/stationScoring";

const station = {
  examiner_checklist: "[{'domain': 'Risk recognition', 'marks': 5, 'expected_evidence': \"Withhold lithium and measure serum lithium level\"}]",
  critical_errors: "['Delays or omits: urgent renal function and electrolytes']",
};

describe("station marking", () => {
  it("parses python-style lists with apostrophes", () => {
    expect(parseLiteral("['patient\\'s view', None]")).toEqual(["patient's view", null]);
  });
  it("awards marks only for covered checklist items", () => {
    const r = markStation(buildChecklist(station), "I would withhold lithium and check a serum lithium level.");
    expect(r.score).toBe(5);
    expect(r.criticalMissed).toHaveLength(1);
  });
  it("prompts the candidate when a vital step is missed, and not when all are met", () => {
    const items = buildChecklist(station);
    expect(stagedPrompt(markStation(items, "withhold lithium"))).toMatch(/Examiner/);
    expect(stagedPrompt(markStation(items, "withhold lithium, serum lithium level, urgent renal function and electrolytes"))).toBeNull();
  });
});

import { buildStationRubric } from "@/lib/stationScoring";
describe("generated station rubric", () => {
  const gen = {
    candidate_tasks: ["Assess sepsis risk", "Plan joint aspiration"],
    examiner_rubric: "Key clinical concern: Septic arthritis. Obtain blood cultures for sepsis; Urgent joint aspiration for culture",
    critical_errors: "Assuming gout excludes infection; Failure to escalate",
    model_answer_brief: "Aspirate the joint.",
  };
  it("groups criteria by task and lists each critical error separately", () => {
    const r = buildStationRubric(gen);
    expect(r.checklist.filter((c) => c.group === "Task 2").some((c) => /aspiration/i.test(c.criterion))).toBe(true);
    expect(r.checklist.filter((c) => c.group === "Critical safety steps")).toHaveLength(0);
    expect(r.criticalErrors).toMatch(/Assuming gout excludes infection/);
    expect(r.criticalErrors).toMatch(/Failure to escalate/);
    expect(r.caseSummary).toMatch(/Septic arthritis/);
    expect(r.hasGuide).toBe(true);
  });
  it("reports no marking guide when the station has nothing to mark against", () => {
    expect(buildStationRubric({ title: "x" }).hasGuide).toBe(false);
  });
  it("uses observable behaviours from a structured domain guide", () => {
    const item = {
      candidate_tasks: ["Assess and agree a plan"],
      examiner_checklist: {
        scoring: "Practice only",
        domains: [
          { domain: "Clinical information gathering and interpretation", marks: 3, observable_behaviours: "Requests the haemoglobin and interprets the result" },
          { domain: "Communication and consultation", marks: 3, observable_behaviours: "Explains uncertainty and agrees the next step" },
        ],
      },
    };
    expect(buildChecklist(item).map((c) => c.text)).toContain("Requests the haemoglobin and interprets the result");
    const r = buildStationRubric(item);
    expect(r.checklist.some((c) => c.criterion.includes("haemoglobin") && c.detail.includes("information gathering"))).toBe(true);
    expect(r.checklist.some((c) => c.criterion.includes("Explains uncertainty") && c.detail.includes("Communication"))).toBe(true);
  });
});

 describe("safety rubric integrity", () => {
  it("does not award marks for an unsafe act or merely repeating the question", () => {
    const item = { candidate_tasks: ["Assess chest pain"], examiner_essentials: ["Obtain urgent ECG"], critical_errors: ["Discharges suspected ACS without assessment"] };
    expect(buildChecklist(item).some(c => /discharges/i.test(c.text))).toBe(false);
    expect(buildStationRubric(item).checklist.some(c => /discharges|addresses the task/i.test(c.criterion))).toBe(false);
    expect(buildStationRubric(item).criticalErrors).toMatch(/Discharges/);
  });
  it("does not manufacture a marking guide from candidate tasks alone", () => {
    expect(buildChecklist({candidate_tasks:["Assess chest pain"]})).toHaveLength(0);
    expect(buildStationRubric({candidate_tasks:["Assess chest pain"]}).hasGuide).toBe(false);
  });
});
