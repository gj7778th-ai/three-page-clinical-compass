import { describe, expect, it } from "vitest";
import { concealLine, concealPrompt, concealTask, diagnosisTerms, INDIRECT_PROMPT, OPEN_DIAGNOSIS_TASK } from "@/lib/concealDiagnosis";

describe("station tasks and prompts never name the diagnosis before submit (owner, 23 Dec 2026)", () => {
  it("turns a give-away instruction into an open question", () => {
    expect(concealLine("Diagnose anaphylaxis immediately", "Paediatric anaphylaxis — StAMPS adaptation")).toBe(OPEN_DIAGNOSIS_TASK);
    expect(concealLine("Recognise septic arthritis as a time-critical diagnosis", "Septic arthritis in a child")).toBe(OPEN_DIAGNOSIS_TASK);
  });
  it("removes the condition named in the title from other tasks", () => {
    const out = concealLine("Assess stability and focused differential for diving illness", "Diving illness");
    expect(out).not.toMatch(/diving illness/i); expect(out).toMatch(/this presentation/);
    expect(concealLine("Assess dehydration and shock", "Severe dehydration in infant")).not.toMatch(/dehydration/i);
  });
  it("leaves ordinary tasks and symptom words alone", () => {
    const task = "Take a focused history exploring symptoms, red flags, and patient concerns (ICE).";
    expect(concealLine(task, "A new parent with a headache")).toBe(task);
    expect(diagnosisTerms("A new parent with a headache")).toEqual([]);
  });
  it("keeps one open question when several lines gave the diagnosis away", () => {
    expect(concealTask("Recognise sepsis\nIdentify the source\nGive fluids", "Remote neonatal sepsis").split("\n")).toEqual([OPEN_DIAGNOSIS_TASK, "Give fluids"]);
  });
  it("prompts are indirect questions only", () => {
    expect(concealPrompt("Worried vaccines caused symptoms and fears stigma", "Child developmental delay")).toBe(INDIRECT_PROMPT);
    expect(concealPrompt("Have you considered anaphylaxis?", "Paediatric anaphylaxis")).toBe(INDIRECT_PROMPT);
    const ok = "Examiner: What else would you check before sending this patient home?";
    expect(concealPrompt(ok, "Paediatric anaphylaxis")).toBe(ok);
  });
});
