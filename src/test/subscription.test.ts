import { describe, expect, it } from "vitest";
import { isActiveSub } from "@/lib/subscription";
const now = Date.parse("2026-12-03T00:00:00Z");
describe("isActiveSub", () => {
  it("active with future end is active", () => expect(isActiveSub({ status: "active", price_id: "x", current_period_end: "2027-12-03T00:00:00Z", cancel_at_period_end: false }, now)).toBe(true));
  it("canceled with time left keeps access", () => expect(isActiveSub({ status: "canceled", price_id: "x", current_period_end: "2027-01-01T00:00:00Z", cancel_at_period_end: true }, now)).toBe(true));
  it("canceled and expired has no access", () => expect(isActiveSub({ status: "canceled", price_id: "x", current_period_end: "2026-01-01T00:00:00Z", cancel_at_period_end: true }, now)).toBe(false));
  it("no subscription has no access", () => expect(isActiveSub(null, now)).toBe(false));
});
