import { describe, expect, it } from "vitest";
import { EXAM_STEPS, OPEN_EXAM_IMAGES } from "@/lib/examIllustratedSteps";

describe("illustrated examination pictures", () => {
  it("serves all seven open-licence pictures from the app, not from Wikimedia", () => {
    const images = Object.values(OPEN_EXAM_IMAGES);
    expect(images.length).toBe(7);
    for (const img of images) {
      expect(img.src).toMatch(/^\/__l5e\/assets-v1\//);
      expect(img.width).toBeGreaterThan(0);
      expect(img.height).toBeGreaterThan(0);
    }
  });
  it("keeps author, licence and original source for every picture", () => {
    for (const img of Object.values(OPEN_EXAM_IMAGES)) {
      expect(img.author.length).toBeGreaterThan(2);
      expect(img.license).toMatch(/^CC/);
      expect(img.licenseUrl).toMatch(/^https:\/\/creativecommons\.org\//);
      expect(img.file).toMatch(/\.(jpe?g|png)$/i);
    }
  });
  it("every picture named on a step card exists", () => {
    for (const steps of Object.values(EXAM_STEPS)) for (const [, , , , ...ids] of steps) for (const id of ids) expect(OPEN_EXAM_IMAGES[id], id).toBeDefined();
  });
});
