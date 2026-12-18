import { describe, it, expect } from "vitest";
import map from "./brandMap.json";
import { readFileSync, readdirSync } from "node:fs";

const brands = Object.keys(map as Record<string, string>);
const re = new RegExp(`\\b(${brands.map((b) => b.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&")).join("|")})\\b`);

describe("generic names only (vaccines excepted)", () => {
  it("standard treatment lists contain no trade names", () => {
    const bad = readFileSync("src/lib/standardTx.ts", "utf8").split("\n").filter((l) => re.test(l) && !/vaccin|immunis/i.test(l));
    expect(bad).toEqual([]);
  });
  it("presentation sheets contain no trade names outside vaccine text", () => {
    const bad = readdirSync("src/data/pres").filter((f) => {
      const lines = readFileSync(`src/data/pres/${f}`, "utf8").split("\n");
      return lines.some((l) => re.test(l) && !/vaccin|immunis/i.test(l) && !/^\s*"(?:ACSQHC|Australian .*?(?:product information|consumer medicine information)|.* product information, section|.* consumer medicine information|.*consumer medicine information)/i.test(l));
    });
    expect(bad).toEqual([]);
  });
});
