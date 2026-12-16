import { describe, it, expect } from "vitest";
import { ecgKeys } from "@/lib/ecgResolve";
import { ECG_PATTERNS } from "@/components/Ecg";
describe("ECG strip keys", () => {
  it("gives chest pain sheet distinct strips from prose", () => {
    const k = ecgKeys(["Anterior STEMI: ST elevation in V1-V4", "Wellens Syndrome: deeply inverted T", "Pericarditis: diffuse ST elevation", "PE: S1Q3T3", "NSTEMI: ST depression", "de Winter T waves", "Inferior STEMI in II, III, aVF"], ECG_PATTERNS);
    expect(k).toEqual(["normal", "stemi", "wellens", "pericarditis", "pe", "stdep", "dewinter"]);
  });
  it("does not read aVF as VF", () => { expect(ecgKeys(["ST elevation in aVF"], ECG_PATTERNS)).toEqual(["normal", "stemi"]); });
});
