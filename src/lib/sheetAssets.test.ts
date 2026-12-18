import { afterEach, describe, expect, it, vi } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import manifest from "@/data/sheet-manifest.json";
import { loadPresentation, builtNumbers } from "@/lib/presentations";
import { loadCondition, builtConditions } from "@/lib/conditionSheets";

// Vitest does not run Start's client/server transform; simulate the SSR request context.
vi.mock("@tanstack/react-start/server", () => ({ getRequestUrl: () => new URL("http://localhost:8080/p/1286") }));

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
  it("reports every catalogue presentation without a published asset", () => {
    const catalogue = JSON.parse(readFileSync("src/data/catalogue.json", "utf8")) as { n: number; t: string; s?: string }[];
    const coverage = JSON.parse(readFileSync("drafts/presentation-review/catalogue-coverage.json", "utf8")) as {
      catalogueEntries: number; publishedPresentationAssets: number; missingPublishedAssets: number;
      missing: { number: number; title: string; section: string | null; status: string }[];
    };
    const missing = catalogue.filter(item => !manifest.presentations[String(item.n)]).map(item => ({
      number: item.n, title: item.t, section: item.s ?? null, status: "catalogue entry has no published presentation asset",
    }));
    expect(coverage.catalogueEntries).toBe(catalogue.length);
    expect(coverage.publishedPresentationAssets).toBe(Object.keys(manifest.presentations).length);
    expect(coverage.missingPublishedAssets).toBe(missing.length);
    expect(coverage.missing).toEqual(missing);
  });

  it("loads the IVF sheet by its static asset path", async () => {
    const source = JSON.parse(readFileSync("src/data/pres/1286.json", "utf8"));
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(source)));
    vi.stubGlobal("fetch", fetcher);
    expect(await loadPresentation(1286)).toEqual(expect.objectContaining(source));
    expect(fetcher).toHaveBeenCalledWith(new URL(manifest.presentations["1286"], "http://localhost:8080").href);
  });
  it("never publishes condition sheets as static files while Part 5 is unfinished", () => {
    const paths: Record<string, string> = manifest.conditions;
    expect(Object.values(paths).length).toBeGreaterThan(0);
    for (const p of Object.values(paths)) expect(p.startsWith("hidden:")).toBe(true);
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
  }, 15000); // the loader retries with back-off before surfacing the failure
});