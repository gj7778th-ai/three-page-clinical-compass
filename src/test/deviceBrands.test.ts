import { describe, expect, it } from "vitest";
import data from "@/data/refs/device-brands.json";
import { deviceBrandLabel as brand } from "@/lib/deviceBrands";

describe("device brand names beside generic medicines", () => {
  it("names inhaler, insulin, implant and autoinjector products", () => {
    expect(brand("Salbutamol", "SABA")).toContain("Ventolin Inhaler");
    expect(brand("Budesonide/Formoterol (budesonide-formoterol)", "ICS/LABA")).toContain("Symbicort Turbuhaler");
    expect(brand("Fluticasone/Salmeterol", "ICS/LABA")).toBe("Seretide Inhaler, Seretide Accuhaler");
    expect(brand("Insulin glargine U100", "Long-acting basal insulin analogue")).toContain("Optisulin SoloStar");
    expect(brand("Etonogestrel implant", "Progestogen")).toBe("Implanon NXT");
    expect(brand("Levonorgestrel 52 mg intrauterine system", "Progestogen")).toBe("Mirena");
    expect(brand("Goserelin", "GnRH agonist")).toBe("Zoladex Implant");
    expect(brand("Adrenaline (adrenaline autoinjector)", "Sympathomimetic")).toBe("EpiPen, Anapen");
    expect(brand("Naloxone nasal spray", "Opioid antagonist")).toBe("Nyxoid");
  });
  it("stays silent for non-device forms, ambiguous rows and rows already naming a brand", () => {
    for (const [drug, cls] of [
      ["Budesonide (budesonide nasal)", "Intranasal Corticosteroid"], ["Budesonide (Jorveza)", "Corticosteroid"], ["Fluticasone", "Inhaled corticosteroid"],
      ["Glycopyrronium", "Antimuscarinic"], ["Insulin", "Hormone"], ["Insulin aspart / lispro / glulisine", "Rapid-acting"], ["Insulin degludec/liraglutide (fixed-ratio)", "Combination"],
      ["Naloxone", "Opioid antagonist"], ["Buprenorphine + Naloxone", "Partial agonist"], ["Adrenaline", "Sympathomimetic"], ["lidocaine 1% with Adrenaline", "Local Anaesthetic"],
      ["Levonorgestrel", "Emergency contraception"], ["Ipratropium (Atrovent)", "SAMA"], ["Metformin", "Biguanide"], ["Prednisolone", "Oral corticosteroid"],
    ] as const) expect(brand(drug, cls), drug).toBe("");
  });
  it("records a source for every entry", () => {
    for (const e of data.entries) expect(Object.keys(data.sources)).toContain(e.source);
    expect(data.entries.every((e) => e.brands.length > 0 && e.components.length > 0)).toBe(true);
  });
});
