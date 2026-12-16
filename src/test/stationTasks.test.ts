import { describe, it, expect } from "vitest";
import { stationTasks } from "@/components/studio/OriginalStation";
describe("stationTasks", () => {
  it("keeps a stored task list", () => expect(stationTasks({ sid: "a", level: "x", candidate_tasks: ["A", "B"] })).toEqual(["A", "B"]));
  it("splits instruction text into tasks when no list is stored", () =>
    expect(stationTasks({ sid: "a", level: "x", candidate_instructions: "Assess her risks. Explain your plan." })).toEqual(["Assess her risks.", "Explain your plan."]));
});
