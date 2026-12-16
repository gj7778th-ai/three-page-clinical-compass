import { describe, it, expect } from "vitest";
import catalogue from "@/data/catalogue.json";
import { isRoutineMentalHealth } from "./nonClinical";
type I = { n: number; t: string; s?: string };
const items = (Array.isArray(catalogue) ? catalogue : (catalogue as { items: I[] }).items) as I[];
const mh = items.filter((i) => /mental health and psychological/i.test(i.s ?? ""));
describe("ABCDE on mental health sheets", () => {
  it("hides ABCDE on routine low mood/anxiety topics", () => {
    const routine = mh.find((i) => /depress|anxi|low mood/i.test(i.t) && !/suicid|harm/i.test(i.t))!;
    expect(isRoutineMentalHealth(routine.n, routine.t)).toBe(true);
  });
  it("keeps ABCDE for suicide, self-harm and overdose", () => {
    for (const t of ["I have thoughts of suicide", "I have attempted self-harm", "I have overdosed"]) expect(isRoutineMentalHealth(mh[0]!.n, t)).toBe(false);
  });
  it("keeps ABCDE outside mental health", () => {
    const chest = items.find((i) => /chest pain/i.test(i.t))!;
    expect(isRoutineMentalHealth(chest.n, chest.t)).toBe(false);
  });
});
