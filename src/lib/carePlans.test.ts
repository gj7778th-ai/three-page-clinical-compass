import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { CARE_PLANS } from "./carePlans";
import { checkCarePlan } from "../../scripts/generate-care-plans.mjs";
describe("care plan sheets", () => {
  it("rejects retired GPMP/TCA items unless marked retired", () => {
    expect(checkCarePlan("<h2>x</h2>".repeat(10) + "<p>Claim item 721 now</p>")).toContain("721 not marked retired");
    expect(checkCarePlan("<h2>x</h2>".repeat(10) + "<p>Item 721 is retired.</p>")).toEqual([]);
  });
  it("rejects brand names", () => {
    expect(checkCarePlan("<h2>x</h2>".repeat(10) + "Ventolin")).toContain("brand name Ventolin");
  });
  it("every saved sheet passes the checks and is listed", () => {
    const slugs = new Set(CARE_PLANS.map((p) => p.slug));
    for (const f of existsSync("public/care-plans") ? readdirSync("public/care-plans") : []) {
      expect(slugs.has(f.replace(/\.html$/, ""))).toBe(true);
      expect(checkCarePlan(readFileSync(`public/care-plans/${f}`, "utf8"))).toEqual([]);
    }
  });
});
