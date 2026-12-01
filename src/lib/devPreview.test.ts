import { describe, expect, it } from "vitest";
import { isDevPreviewHost } from "./devPreview";
describe("isDevPreviewHost", () => {
  it("treats Lovable preview hosts as preview", () => {
    expect(isDevPreviewHost("id-preview--f532aeb2-2279-410b-b067-df582344f277.lovable.app")).toBe(true);
    expect(isDevPreviewHost("localhost")).toBe(true);
  });
  it("treats the published site as public", () => {
    expect(isDevPreviewHost("three-page-clinical-compass.lovable.app")).toBe(false);
    expect(isDevPreviewHost("id-preview--x.evil.com")).toBe(false);
  });
});
