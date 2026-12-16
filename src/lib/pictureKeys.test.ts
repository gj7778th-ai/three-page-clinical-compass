import { describe, expect, it } from "vitest";
import { imageKey, svgKey, uploadProblem, isPictureSize } from "./pictureKeys";
describe("picture keys", () => {
  it("ignores signing tokens so a picture keeps one key", () => {
    const a = imageKey("https://x.supabase.co/storage/v1/object/sign/guide-pictures/teaching/abc.png?token=1");
    const b = imageKey("https://x.supabase.co/storage/v1/object/sign/guide-pictures/teaching/abc.png?token=2");
    expect(a).toBe(b); expect(a).toBe("storage:guide-pictures/teaching/abc.png");
  });
  it("keeps same-site paths and drops queries", () => { expect(imageKey("/__l5e/assets-v1/1/x.png?v=3")).toBe("/__l5e/assets-v1/1/x.png"); });
  it("gives the same drawing the same key", () => { expect(svgKey("<svg><path d='M0 0'/></svg>")).toBe(svgKey("<svg><path d='M0 0'/></svg>")); });
  it("accepts only pictures up to 10 MB", () => {
    expect(uploadProblem("image/png", 1000)).toBeNull();
    expect(uploadProblem("application/pdf", 1000)).not.toBeNull();
    expect(uploadProblem("image/jpeg", 11 * 1024 * 1024)).not.toBeNull();
  });
  it("skips icons", () => { expect(isPictureSize(24, 24)).toBe(false); expect(isPictureSize(300, 200)).toBe(true); });
});
