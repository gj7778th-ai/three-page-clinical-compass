import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MASTER_TEMPLATE_SHEETS, usesMasterTemplate } from "./masterTemplate";

const asthma = () => JSON.parse(readFileSync("src/data/pres/0062.json", "utf8"));

describe("asthma-only P1 rollout", () => {
  it("activates existing P56 without rolling out to other presentations", () => {
    expect([...MASTER_TEMPLATE_SHEETS]).toEqual([26, 62]);
    expect(usesMasterTemplate(62)).toBe(true);
    expect(usesMasterTemplate(26)).toBe(true);
    expect(usesMasterTemplate(63)).toBe(false);
    expect(JSON.parse(readFileSync("src/data/presentation-numbers.json", "utf8"))["62"]).toBe(56);
    expect(asthma().id).toBe("p-62");
  });
  it("preserves every original asthma source field", () => {
    const p = asthma();
    delete p.redesign;
    expect(createHash("sha256").update(JSON.stringify(p)).digest("hex"))
      .toBe("968baaf6e665ae94c19741f9a6eefa44adcf272afe2cc21d0a12ce58ba592978");
  });
  it("retains every focused history area and original respiratory question", () => {
    const p = asthma();
    const items = p.redesign.history.flatMap((g: { items: { area?: string; q?: string }[] }) => g.items);
    expect(items.filter((i: { area?: string }) => i.area).map((i: { area: string }) => i.area))
      .toEqual(p.template.historyQuestions.map((i: { area: string }) => i.area));
    expect(items.filter((i: { q?: string }) => i.q).map((i: { q: string }) => i.q))
      .toEqual(p.history.items.map((i: { question: string }) => i.question));
    expect(p.redesign.patientReply).toBe(p.presentation);
    expect(JSON.stringify(p.redesign.history)).not.toMatch(/SOCRATES|chest pain/i);
  });
  it("uses the existing asthma emergency, same-day and stable action wording", () => {
    const p = asthma();
    expect(p.redesign.actionCard).toEqual(p.template.safetyNet);
    expect(p.redesign.actionCard.red.join(" ")).toContain("Call 000");
    expect(p.redesign.actionCard.red.join(" ")).toContain("silent chest");
    expect(p.redesign.actionCard.amber.join(" ")).toContain("same-day assessment");
    expect(p.redesign.actionCard.green.join(" ")).toContain("written asthma action plan");
  });
  it("preserves all four original management regimens in the P1 table", () => {
    const p = asthma();
    expect(p.redesign.treatment).toHaveLength(p.conditionMgmt.length);
    p.conditionMgmt.forEach((source: { condition: string; medicines: string; sideEffects: string; contraindications: string }, i: number) => {
      const mapped = p.redesign.treatment[i];
      expect(mapped.condition).toBe(source.condition);
      expect(mapped.source).toBe(i);
      expect(mapped.rows[0]).toMatchObject({ dose: source.medicines, se: source.sideEffects, caution: source.contraindications });
    });
  });
  it("serves the exact updated asthma source bytes", () => {
    expect(readFileSync("public/data/pres/0062.json", "utf8")).toBe(readFileSync("src/data/pres/0062.json", "utf8"));
  });
});
