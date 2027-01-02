import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { applySourcedDoses, type Presentation, type SourcedDoses } from "@/lib/presentations";
it("adds checked product strengths to all four exact-name, exact-indication capsule rows, retaining every original field", () => {
  for (const n of [226,227,228,238]) {
    const p = { ...JSON.parse(readFileSync(`src/data/pres/${String(n).padStart(4,"0")}.json`,"utf8")), number:n } as Presentation;
    const o = JSON.parse(readFileSync(`public/data/sourced-doses/${n}.json`,"utf8")) as SourcedDoses;
    const after = applySourcedDoses(p,o);
    expect(after.drugs.filter(d=>d.doseNote)).toHaveLength(1);
    for(const [i,d] of p.drugs.entries()) {
      const a=after.drugs[i]!;
      for(const [key,value] of Object.entries(d)) expect((a as unknown as Record<string,unknown>)[key]).toEqual(value);
    }
    const note=after.drugs.find(d=>d.doseNote)!.doseNote!;
    expect(note).toContain("dutasteride 500 micrograms + tamsulosin hydrochloride 400 micrograms");
    expect(note).toContain("approximately 30 minutes after the same meal");
    expect(note).toContain("Adult men with moderate-to-severe symptomatic benign prostatic hyperplasia");
    expect(after.references).toContain(o.sources[0]);
    expect(applySourcedDoses(after,o)).toEqual(after);
    expect(applySourcedDoses(p,{...o,number:n+1})).toBe(p);
    expect(applySourcedDoses(p,{...o,drugs:[{...o.drugs[0]!,indication:"Unrelated indication"}]})).toBe(p);
  }
});
