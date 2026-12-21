import { describe, it, expect } from "vitest";
import map from "./brandMap.json";
import { readFileSync, readdirSync } from "node:fs";

const brands = Object.keys(map as Record<string, string>);
const re = new RegExp(`\\b(${brands.map((b) => b.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&")).join("|")})\\b`);

const permittedProduct = /vaccin|immunis|inhal|nebulis|device|implant|autoinjector|auto-injector|prefilled|pen injector|spacer|\bSABA\b|\bSAMA\b|\bICS\b|\bLABA\b|\bLAMA\b/i;
const forbiddenName = (name: string, context: string) => re.test(name) && !permittedProduct.test(context);

describe("generic medicine names with vaccine and device-product exceptions", () => {
  it("standard treatment lists contain no trade names", () => {
    const bad = readFileSync("src/lib/standardTx.ts", "utf8").split("\n").filter((l) => re.test(l) && !/vaccin|immunis/i.test(l));
    expect(bad).toEqual([]);
  });
  it("presentation medication-name fields use generics outside vaccine and device products", () => {
    const bad = readdirSync("src/data/pres").filter((f) => {
      const sheet = JSON.parse(readFileSync(`src/data/pres/${f}`, "utf8")) as { drugs?: { drug: string; class: string; indication: string; dose: string }[]; conditionMgmt?: { medicines: string; condition: string }[] };
      // References and product-specific dose citations are not medication-name labels.
      return (sheet.drugs ?? []).some(d => forbiddenName(d.drug, `${d.drug} ${d.class} ${d.indication} ${d.dose}`))
        || (sheet.conditionMgmt ?? []).some(d => forbiddenName(d.medicines, `${d.condition} ${d.medicines}`));
    });
    expect(bad).toEqual([]);
  });
  it("allows device brands but still rejects non-device branded medication labels", () => {
    const brand = brands[0]!;
    expect(forbiddenName(brand, 'inhaler device')).toBe(false);
    expect(forbiddenName(brand, 'oral tablets')).toBe(true);
  });
});
