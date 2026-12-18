import { readdirSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EcgStrip, ECG_PATTERNS } from "./Ecg";
import { ecgKeys, resolveEcgKey } from "@/lib/ecgResolve";
import { EMERGENCY_ECGS, PATHWAY_ECGS } from "@/lib/ecgLinks";

function render(kind: string) {
  const root = document.createElement("div");
  root.innerHTML = renderToStaticMarkup(<EcgStrip kind={kind} />);
  return root;
}

describe("ECG visual QA", () => {
  it("has a distinct, bounded, forward-drawing waveform for every registered pattern", () => {
    const paths = new Set<string>();
    for (const kind of Object.keys(ECG_PATTERNS)) {
      const root = render(kind);
      const svg = root.querySelector("svg")!;
      const d = svg.querySelector("path")!.getAttribute("d")!;
      const [, , width, height] = svg.getAttribute("viewBox")!.split(" ").map(Number);
      expect(svg.getAttribute("aria-label")).toContain("not a calibrated ECG");
      expect(root.textContent).toContain("Schematic only");
      expect(paths.has(d), kind + " waveform duplicated").toBe(false);
      paths.add(d);
      expect(d).toMatch(/^M0,32/);
      expect(d).toMatch(/L200,32$/);
      let lastX = 0;
      // An M opens a new independent subpath (e.g. atrial and ventricular overlays).
      for (const command of d.matchAll(/([MLQ])([^MLQ]+)/g)) {
        if (command[1] === "M") lastX = 0;
        for (const point of command[2]!.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)) {
          const x = Number(point[1]), y = Number(point[2]);
          expect(x, kind + " x is clipped").toBeGreaterThanOrEqual(0);
          expect(x, kind + " x is clipped").toBeLessThanOrEqual(width!);
          expect(y, kind + " y is clipped").toBeGreaterThanOrEqual(0);
          expect(y, kind + " y is clipped").toBeLessThanOrEqual(height!);
          expect(x, kind + " traces backwards").toBeGreaterThanOrEqual(lastX);
          lastX = x;
        }
      }
    }
    expect(paths.size).toBe(Object.keys(ECG_PATTERNS).length);
  });

  it.each(["missing-pattern", "constructor", "__proto__"])("never substitutes a normal tracing for %s", (kind) => {
    const root = render(kind);
    expect(root.querySelector("svg")).toBeNull();
    expect(root.textContent).toContain("ECG schematic unavailable");
    expect(root.textContent).not.toContain("Normal sinus rhythm");
    expect(resolveEcgKey(kind, ECG_PATTERNS)).toBeNull();
  });

  it("prioritises P1's named ECG patterns over secondary findings in their text", () => {
    const chest = JSON.parse(readFileSync("src/data/pres/0026.json", "utf8"));
    expect(resolveEcgKey("Anterior STEMI: reciprocal ST depression in other leads", ECG_PATTERNS)).toBe("stemi");
    expect(resolveEcgKey("NSTEMI: ST depression", ECG_PATTERNS)).toBe("stdep");
    expect(resolveEcgKey("Posterior STEMI: horizontal ST depression", ECG_PATTERNS)).toBe("stdep");
    const keys = ecgKeys(chest.ecgPatterns, ECG_PATTERNS);
    expect(keys[0]).toBe("normal");
    expect(keys).toEqual(expect.arrayContaining(["stemi", "stdep", "wellens", "dewinter"]));
  });

  it("validates every static ECG chapter and registered pathway/emergency pattern key", () => {
    for (const name of readdirSync("public/ecg").filter((file) => file.endsWith(".json"))) {
      const topic = JSON.parse(readFileSync("public/ecg/" + name, "utf8"));
      for (const pattern of topic.patterns ?? []) {
        expect(Object.hasOwn(ECG_PATTERNS, pattern.kind), name + ": " + pattern.kind).toBe(true);
      }
    }
    for (const [source, kinds] of Object.entries({ ...EMERGENCY_ECGS, ...PATHWAY_ECGS })) {
      for (const kind of kinds) expect(Object.hasOwn(ECG_PATTERNS, kind), source + ": " + kind).toBe(true);
    }
  });
});
