import { describe, expect, it } from "vitest";
import { pictureDisplayWidth, viewerOpenWidth } from "@/lib/pictureSize";

describe("chapter picture sizes (owner, 23 Dec 2026)", () => {
  it("doubles very small pictures", () => { expect(pictureDisplayWidth(200, 900)).toBe(400); });
  it("keeps medium pictures at their own size", () => { expect(pictureDisplayWidth(500, 900)).toBe(500); });
  it("shows large pictures at 40–50% of their size", () => {
    const w = pictureDisplayWidth(1600, 900)!;
    expect(w / 1600).toBeGreaterThanOrEqual(0.4); expect(w / 1600).toBeLessThanOrEqual(0.5);
  });
  it("never exceeds the space available and leaves icons alone", () => {
    expect(pictureDisplayWidth(1600, 360)).toBe(360); expect(pictureDisplayWidth(32, 900)).toBeNull();
  });
  it("opens the enlarged viewer sharp: never beyond the picture's pixels, except doubled small ones", () => {
    expect(viewerOpenWidth(800, 1100)).toBe(800); expect(viewerOpenWidth(3000, 1100)).toBe(1100); expect(viewerOpenWidth(200, 1100)).toBe(400);
  });
});

import { NO_ENLARGE_GUIDES } from "@/lib/pictureSize";
describe("diet chapter pictures (owner, 24 Dec 2026)", () => {
  it("shows small originals at their own size, never enlarged", () => {
    expect(NO_ENLARGE_GUIDES.has("lifestyle-diet-exercise")).toBe(true);
    expect(pictureDisplayWidth(137, 900, false)).toBe(137);
    expect(pictureDisplayWidth(137, 900)).toBe(274);
  });
});
