import { describe, expect, it } from "vitest";
import { applyJsonOverride } from "@/lib/owner";
describe("applyJsonOverride", () => {
  const base = { title: "Original" };
  it("uses owner-edited body", () => expect(applyJsonOverride(base, { body: '{"title":"Edited"}' })).toEqual({ title: "Edited" }));
  it("keeps original when no edit", () => expect(applyJsonOverride(base, null)).toBe(base));
  it("keeps original when edit is invalid", () => expect(applyJsonOverride(base, { body: "{bad" })).toBe(base));
});
