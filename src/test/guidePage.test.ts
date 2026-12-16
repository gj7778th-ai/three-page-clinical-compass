import { describe, expect, it } from "vitest";
// @ts-expect-error untyped dev script
import { checkPage } from "../../scripts/generate-guides.mjs";

const secs = ["Overview", "References"];
const body = "<h2>Overview</h2>" + "x".repeat(6000) + "<h2>References</h2>";
describe("guide page gate", () => {
  it("passes a complete page", () => expect(checkPage(body, secs)).toEqual([]));
  it("rejects brand names", () => expect(checkPage(body + " Ozempic", secs)).toContain("brand name Ozempic"));
  it("rejects a missing section", () => expect(checkPage(body.replace("References", "Refs"), secs)).toContain("missing section References"));
});
