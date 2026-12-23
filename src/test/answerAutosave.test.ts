import { describe, it, expect, beforeEach } from "vitest";
import { loadSaved, saveNow, purgeSavedAnswers } from "@/lib/answerAutosave";
describe("station answers start blank on every attempt", () => {
  beforeEach(() => localStorage.clear());
  it("never restores a typed answer", () => {
    saveNow("gp_atlas_workstation_v1_X", "typed answer");
    expect(loadSaved<string>("gp_atlas_workstation_v1_X", "")).toBe("");
    expect(localStorage.getItem("gp_atlas_workstation_v1_X")).toBeNull();
  });
  it("clears answers stored by older versions and returns the fallback", () => {
    localStorage.setItem("gp_atlas_cbd_answers_v1_cbd_C1", JSON.stringify(["old answer"]));
    expect(loadSaved<string[]>("gp_atlas_cbd_answers_v1_cbd_C1", [])).toEqual([]);
    expect(localStorage.getItem("gp_atlas_cbd_answers_v1_cbd_C1")).toBeNull();
  });
  it("purges every old answer key but keeps scores and progress", () => {
    localStorage.setItem("gp_atlas_task_pad_v1_S1", "{}");
    localStorage.setItem("gp_atlas_pad_v1_S1", "{}");
    localStorage.setItem("gp-atlas-exam-progress-v1", "{\"v\":1}");
    localStorage.setItem("gp-atlas-cbd-progress-v1", "{}");
    expect(purgeSavedAnswers()).toBe(2);
    expect(localStorage.getItem("gp-atlas-exam-progress-v1")).not.toBeNull();
    expect(localStorage.getItem("gp-atlas-cbd-progress-v1")).not.toBeNull();
  });
});
