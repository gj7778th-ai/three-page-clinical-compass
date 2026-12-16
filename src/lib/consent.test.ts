import { describe, it, expect } from "vitest";
import { hasCurrentConsent, REFUND_POLICY_VERSION } from "./consent";
describe("refund consent", () => {
  it("blocks payment without consent", () => { expect(hasCurrentConsent([])).toBe(false); expect(hasCurrentConsent(null)).toBe(false); });
  it("blocks payment with an old policy version", () => { expect(hasCurrentConsent([{ version: "2026-01-01" }])).toBe(false); });
  it("allows payment with current consent", () => { expect(hasCurrentConsent([{ version: REFUND_POLICY_VERSION }])).toBe(true); });
});
