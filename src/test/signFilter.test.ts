import { describe, expect, it } from "vitest";
import { classifySign, filterSigns } from "@/lib/signFilter";
describe("sign filters", () => {
  it("Osler nodes are cardiovascular", () => expect(classifySign("Osler nodes endocarditis").systems).toContain("Cardiovascular"));
  it("tympanic membrane signs are otoscopy", () => expect(classifySign("Bulging tympanic membrane").modalities).toContain("Otoscopy"));
  it("search by condition finds the sign", () => {
    const items = [{ key: "a", title: "Malar rash", text: "Lupus", image: null }, { key: "b", title: "Clubbing", text: "Lung cancer", image: null }];
    expect(filterSigns(items, "lupus", "", "").map((i) => i.key)).toEqual(["a"]);
    expect(filterSigns(items, "", "Respiratory", "").map((i) => i.key)).toEqual(["b"]);
  });
});
