import { describe, it, expect } from "vitest";
import { loadSaved, saveNow, clearSaved } from "@/lib/answerAutosave";
describe("answer autosave", () => {
  it("restores saved answers and clears them", () => {
    saveNow("k", ["typed", "dictated"]);
    expect(loadSaved<string[]>("k", [])).toEqual(["typed", "dictated"]);
    clearSaved("k");
    expect(loadSaved<string[]>("k", [])).toEqual([]);
  });
});
