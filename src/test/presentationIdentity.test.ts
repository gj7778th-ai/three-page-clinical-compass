import { describe, it, expect, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { withPresentationNumber, loadPresentation, type Presentation } from "@/lib/presentations";
import { isMixedSheet } from "@/lib/mixedSheets";
import { fetchSheetAsset } from "@/lib/sheetAssets";
vi.mock("@/lib/sheetAssets", () => ({ fetchSheetAsset: vi.fn() }));

describe("canonical presentation identity", () => {
  it("numbers all legacy sheets from the opened catalogue record without changing source data", () => {
    const legacy = readdirSync("src/data/pres").filter(f => f.endsWith(".json"))
      .map(f => ({ n: Number(f.slice(0, 4)), p: JSON.parse(readFileSync(`src/data/pres/${f}`, "utf8")) as Presentation }))
      .filter(({ p }) => !p.number);
    expect(legacy).toHaveLength(43);
    for (const { n, p } of legacy) {
      expect(withPresentationNumber(p, n).number).toBe(n);
      expect(p.number).toBeUndefined();
    }
  });
  it("loads the motor vehicle, workplace and aged care reports into their mixed groups", async () => {
    for (const n of [1412, 1420, 1424]) {
      const p = JSON.parse(readFileSync(`src/data/pres/${n}.json`, "utf8")) as Presentation;
      vi.mocked(fetchSheetAsset).mockImplementation(async (path) => {
        if (path.includes("/data/pdf-articles/")) return JSON.parse(readFileSync(`public/data/pdf-articles/${n}.json`,"utf8"));
        return p;
      });
      const loaded = await loadPresentation(n);
      expect(loaded?.number).toBe(n);
      expect(isMixedSheet(loaded!)).toBe(true);
    }
  });
  it("cannot be renumbered by a stale saved body", () => {
    const saved = { number: 26, presentation: "Motor vehicle report" } as Presentation;
    expect(withPresentationNumber(saved, 1412).number).toBe(1412);
    expect(saved.number).toBe(26);
  });
});