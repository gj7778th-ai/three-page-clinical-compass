import { describe, expect, it } from "vitest";
import { gpAid, scoreItems, bandFor, bmi, cockcroftGault, pedsDose, subscaleScore, subBand } from "./gpAids";
const a = (s: string) => gpAid(s)!;
describe("GP Aids scoring", () => {
  it("CHA2DS2-VA: age ≥75 alone scores 2 and recommends anticoagulation", () => {
    const s = scoreItems(a("cha2ds2-va"), [0, 0, 1, 0, 0, 0, 0]);
    expect(s).toBe(2); expect(bandFor(a("cha2ds2-va"), s)!.tone).toBe("high");
  });
  it("Wells DVT: alternative diagnosis subtracts 2", () => { expect(scoreItems(a("wells-dvt"), [1, 0, 0, 0, 0, 0, 0, 0, 0, 1])).toBe(-1); });
  it("Wells PE: >4 is PE likely", () => { expect(bandFor(a("wells-pe"), 4.5)!.tone).toBe("high"); expect(bandFor(a("wells-pe"), 4)!.tone).toBe("ok"); });
  it("CURB-65: 2 is moderate", () => { expect(bandFor(a("curb-65"), 2)!.tone).toBe("warn"); });
  it("PHQ-9 all 'nearly every day' = 27 severe", () => { expect(scoreItems(a("phq-9"), Array(9).fill(3))).toBe(27); });
  it("K10 minimum is 10", () => { expect(scoreItems(a("k10"), Array(10).fill(0))).toBe(10); });
  it("EPDS ≥13 is probable depression", () => { expect(bandFor(a("epds"), 13)!.tone).toBe("high"); });
  it("Centor: age ≥45 subtracts 1", () => { expect(scoreItems(a("centor"), [1, 0, 0, 0, 2])).toBe(0); });
  it("BMI 70 kg / 175 cm ≈ 22.9", () => { expect(bmi(70, 175)).toBeCloseTo(22.86, 1); });
  it("Cockcroft-Gault male 60 y, 80 kg, Cr 100 ≈ 78.7 mL/min", () => { expect(cockcroftGault(60, 80, 100, true)).toBeCloseTo(78.72, 1); });
  it("Paediatric dose capped at adult maximum", () => { expect(pedsDose(15, 80, 1000)).toBe(1000); });
  it("STOP-BANG: 3 intermediate, 5 high", () => { expect(bandFor(a("stop-bang"), 2)!.tone).toBe("ok"); expect(bandFor(a("stop-bang"), 3)!.tone).toBe("warn"); expect(bandFor(a("stop-bang"), 5)!.tone).toBe("high"); });
  it("Epworth: 10 normal, 11 mild, 16 severe", () => { expect(bandFor(a("epworth"), 10)!.tone).toBe("ok"); expect(bandFor(a("epworth"), 11)!.text).toMatch(/^11/); expect(bandFor(a("epworth"), 16)!.text).toMatch(/^16/); expect(scoreItems(a("epworth"), Array(8).fill(3))).toBe(24); });
  it("GCS: 3–15 with 8 severe, 9 moderate, 13 mild", () => { expect(scoreItems(a("gcs"), [0, 0, 0])).toBe(3); expect(scoreItems(a("gcs"), [3, 4, 5])).toBe(15); expect(bandFor(a("gcs"), 8)!.text).toMatch(/severe/); expect(bandFor(a("gcs"), 9)!.text).toMatch(/moderate/); expect(bandFor(a("gcs"), 13)!.text).toMatch(/mild/); });
  it("Mallampati class IV is high", () => { expect(bandFor(a("mallampati"), scoreItems(a("mallampati"), [3]))!.tone).toBe("high"); });
  it("IPSS: 8 moderate, 20 severe, max 35", () => { expect(bandFor(a("ipss"), 7)!.tone).toBe("ok"); expect(bandFor(a("ipss"), 8)!.tone).toBe("warn"); expect(bandFor(a("ipss"), 20)!.tone).toBe("high"); expect(scoreItems(a("ipss"), Array(7).fill(5))).toBe(35); });
  it("DASS-21 subscales are summed ×2", () => { const d = a("dass-21"); const picks = Array(21).fill(0); picks[2] = 3; picks[4] = 2; const dep = d.subscales![0]!; expect(subscaleScore(d, dep, picks)).toBe(10); expect(subBand(dep, 10)!.text).toMatch(/Mild/); expect(subscaleScore(d, d.subscales![1]!, picks)).toBe(0); });
});
