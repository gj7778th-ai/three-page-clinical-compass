import { describe, expect, it } from "vitest";
import { matchesTask, taskTypes } from "./questionTasks";
import type { Item } from "./examStudio";
const item = (fields: Record<string, unknown>): Item => ({ sid: "test", level: "Moderate", ...fields });
describe("clinical task filters", () => {
  it.each([
    ["diagnosis", "What is the most likely diagnosis?"], ["cause", "Choose the causative organism."],
    ["history", "Select focused history questions."], ["examination", "Choose examination findings."],
    ["investigation", "Choose the next investigation."], ["initial-investigation", "Choose the initial investigation."],
    ["confirmatory-investigation", "Which test confirms the diagnosis?"], ["interpretation", "Interpret the ECG."],
    ["management", "Select TWO priority clinical actions."], ["initial-management", "Choose initial management."],
    ["further-management", "Choose further management."], ["emergency", "Select immediate stabilisation steps."],
    ["treatment", "Choose the best treatment."], ["prescribing safety", "Identify the adverse effect."],
    ["dose", "Choose the dose and duration."], ["referral", "Arrange retrieval and escalation."],
    ["monitoring", "Choose follow-up monitoring."], ["prevention", "Choose screening and vaccination."],
    ["risk", "Assess severity and prognosis."], ["communication", "Choose counselling advice."],
    ["legal/ethical", "Assess consent and capacity."], ["safeguarding", "Consider child protection."],
    ["procedure", "Choose the practical technique."],
  ])("includes %s tasks without pre-existing tags", (id, task) => expect(matchesTask(item({ task }), id)).toBe(true));
  it("reads EMQ lead-ins and individual KFP prompts", () => {
    expect(matchesTask(item({ lead_in: "Choose the appropriate referral." }), "referral")).toBe(true);
    expect(matchesTask(item({ questions: [{ prompt: "Select initial investigations." }] }), "initial-investigation")).toBe(true);
  });
  it("classifies embedded MCQ lead-ins, not the clinical story or answers", () => {
    const row = item({ scenario: "Diabetes is treated with insulin. What is the next investigation?", explanation: "Refer urgently", options: ["Emergency admission"] });
    expect([...taskTypes(row)]).toEqual(["investigation"]);
    expect(matchesTask(row, "emergency")).toBe(false);
  });
  it("retains existing type metadata and includes unclassified tasks only under other", () => {
    expect(matchesTask(item({ question_type: "diagnosis" }), "diagnosis")).toBe(true);
    expect(matchesTask(item({ question_type: "single_best_answer" }), "other")).toBe(true);
    expect(matchesTask(item({}), "treatment")).toBe(false);
  });
  it("does not change questions or answer keys", () => {
    const row = item({ task: "Select initial management", correct_indices: [1, 3] });
    const before = JSON.stringify(row); taskTypes(row); expect(JSON.stringify(row)).toBe(before);
  });
  it.each([
    ["CCE", { candidate_tasks: ["Take a focused history.", "Explain initial management."] }, "history"],
    ["OSCE", { candidate_task: "Examine the patient." }, "examination"],
    ["StAMPS", { tasks: ["Arrange retrieval and escalation."] }, "referral"],
    ["EMQ", { theme: "Rashes", vignettes: [{ stem: "A rash. What is the most likely diagnosis?" }] }, "diagnosis"],
    ["KFP", { questions: [{ question: "Choose follow-up monitoring." }] }, "monitoring"],
    ["CBD/PESCI", { qs: ["What bedside investigations would you order?"] }, "investigation"],
  ])("reads %s task fields", (_f, fields, id) => expect(matchesTask(item(fields), id)).toBe(true));
});
