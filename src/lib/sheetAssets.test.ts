import { afterEach, describe, expect, it, vi } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import manifest from "@/data/sheet-manifest.json";
import { loadPresentation, builtNumbers } from "@/lib/presentations";
import { loadCondition, builtConditions } from "@/lib/conditionSheets";

afterEach(() => vi.unstubAllGlobals());

describe("static sheet delivery", () => {
  it("preserves every existing source sheet byte-for-byte and catalogue ID", () => {
    for (const [directory, kind] of [["cardio", "presentations"], ["pres", "presentations"], ["cond", "conditions"]] as const) {
      const entries: Record<string, string> = manifest[kind];
      for (const file of readdirSync(`src/data/${directory}`).filter((f) => /^\d+\.json$/.test(f))) {
        const n = String(Number(file.slice(0, -5)));
        // pres overrides cardio, matching the original glob precedence.
        if (!entries[n]?.startsWith(`/data/${directory}/`)) continue;
        expect(readFileSync(`public/data/${directory}/${file}`, "utf8")).toBe(readFileSync(`src/data/${directory}/${file}`, "utf8"));
        expect(kind === "conditions" ? builtConditions.has(Number(n)) : builtNumbers.has(Number(n))).toBe(true);
      }
    }
  });
  it("loads the IVF sheet by its static asset path", async () => {
    const source = JSON.parse(readFileSync("src/data/pres/1286.json", "utf8"));
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(source)));
    vi.stubGlobal("fetch", fetcher);
    expect(await loadPresentation(1286)).toEqual(source);
    expect(fetcher).toHaveBeenCalledWith(manifest.presentations["1286"]);
  });
  it("loads a condition through the same delivery path", async () => {
    const n = [...builtConditions][0];
    const paths: Record<string, string> = manifest.conditions;
    const source = { n, title: "Existing condition" };
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(source)));
    vi.stubGlobal("fetch", fetcher);
    expect(await loadCondition(n)).toEqual(source);
    expect(fetcher).toHaveBeenCalledWith(paths[String(n)]);
  });
  it("does not fetch absent or invalid identifiers", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    expect(await loadPresentation(-1)).toBeUndefined();
    expect(await loadCondition(9999999)).toBeUndefined();
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("surfaces delivery failures instead of silently marking a built sheet missing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Unavailable", { status: 503 })));
    await expect(loadPresentation(1286)).rejects.toThrow("503");
  });
});