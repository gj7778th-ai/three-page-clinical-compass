import { describe, expect, it } from "vitest";
import { isSignTableHeader, rowPictureKey, ROW_PICTURE_PAGES } from "@/lib/signAdditions";

describe("picture spaces for individual signs and album tiles", () => {
  it("recognises tables that list one sign per row", () => {
    expect(isSignTableHeader(["Sign / Finding", "Clinical Finding / Appearance", "Interpretation", "Visual Reference"])).toBe(true);
    expect(isSignTableHeader(["Finding", "Interpretation"])).toBe(true);
    expect(isSignTableHeader(["Clinical sign or pattern", "Consider"])).toBe(true);
    expect(isSignTableHeader(["Pattern", "Consider"])).toBe(true);
    // Grids of sign names and plain one-column tables are not one-sign-per-row lists.
    expect(isSignTableHeader(["Pitting oedema", "Spider naevi", "Palmar erythema"])).toBe(false);
    expect(isSignTableHeader(["Sign"])).toBe(false);
  });
  it("gives each sign its own stable key, numbering repeats so one picture never shows on two signs", () => {
    const seen = new Map<string, number>();
    expect(rowPictureKey("sign", "sign-kernig-sign", "Kernig sign", seen)).toBe("sign:sign-kernig-sign");
    expect(rowPictureKey("sign", "", "Murphy's sign", seen)).toBe("sign:murphy-s-sign");
    expect(rowPictureKey("sign", "", "Murphy's sign", seen)).toBe("sign:murphy-s-sign-2");
    expect(rowPictureKey("tile", "", "small bowel obstruction X-ray", seen)).toBe("tile:small-bowel-obstruction-x-ray");
    expect(rowPictureKey("sign", "", " – ", seen)).toBeNull();
  });
  it("covers the three signs chapters and the Radiology Album", () => {
    expect([...ROW_PICTURE_PAGES].sort()).toEqual(["clinical-signs-pathology", "clinical-signs-physical", "clinical-signs-radiology", "radiology-album"]);
  });
});

import { signCardKey } from "@/lib/signAdditions";
describe("Physical Signs page cards", () => {
  it("keys a card's picture by its plate number, or its title when it has none", () => {
    expect(signCardKey("ENT-12", "Otitis media")).toBe("sign:ent-12");
    expect(signCardKey(undefined, "Otitis media")).toBe("sign:otitis-media");
    expect(signCardKey("", "")).toBe("sign:untitled");
  });
});
