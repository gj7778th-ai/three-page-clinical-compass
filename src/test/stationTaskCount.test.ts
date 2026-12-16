import { describe, it, expect } from "vitest";
import { workingTasks, targetTaskCount } from "@/lib/stationWorkingPad";

const st = (id: string, stages: number, tasks: number, exams = ["FRACGP"]) => ({
  id, exams, checklist: [], actorPrompts: [], candidateTasks: Array.from({ length: tasks }, (_, i) => `t${i}`),
  stages: Array.from({ length: stages }, (_, i) => ({ title: `S${i}`, question: `q${i}`, checklist: [], disclosure: "", prompt: "" })),
}) as never;

describe("CCE/OSCE task count", () => {
  it("always 4 or 5 tasks, never 6, whatever the written tasks", () => {
    for (let i = 0; i < 300; i++) for (const [s, t] of [[0, 0], [2, 0], [4, 0], [9, 0], [0, 3], [0, 8]]) {
      const n = workingTasks(st(`cce-${i}`, s!, t!)).length;
      expect(n === 4 || n === 5).toBe(true);
    }
  });
  it("roughly half 4 and half 5", () => {
    const fives = Array.from({ length: 1000 }, (_, i) => targetTaskCount(st(`osce-${i}`, 0, 0))).filter((n) => n === 5).length;
    expect(fives).toBeGreaterThan(400);
    expect(fives).toBeLessThan(600);
  });
  it("no written question is dropped when grouping", () => {
    const text = workingTasks(st("x", 9, 0)).map((t) => t.task).join("\n");
    for (let i = 0; i < 9; i++) expect(text).toContain(`q${i}`);
  });
});

import { workingTasks as wt } from "@/lib/stationWorkingPad";
describe("no repeated padded tasks", () => {
  it("history task is not added twice", () => {
    for (const id of ["CCE-001", "CCE-003", "X-1", "X-2"]) {
      const ts = wt({ id, exams: ["CCE"], candidateTasks: ["Take a focused history exploring symptoms, red flags, and patient concerns (ICE).", "Explain your management plan."], checklist: [], stages: [], patientPrompts: [] } as any);
      expect(ts.filter((t) => /histor/i.test(t.label + t.task)).length).toBe(1);
      expect([4, 5]).toContain(ts.length);
    }
  });
});
