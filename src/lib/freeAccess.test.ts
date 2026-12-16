import { describe, it, expect } from "vitest";
import { pickAccess, isActiveSub, FREE_ACCESS } from "./subscription";
const now = Date.parse("2026-12-10T00:00:00Z");
describe("free access", () => {
  it("unlocks until the end date", () => {
    const s = pickAccess(null, "2027-12-10T00:00:00Z", now);
    expect(s?.price_id).toBe(FREE_ACCESS); expect(isActiveSub(s, now)).toBe(true);
  });
  it("ends on the end date", () => { expect(isActiveSub(pickAccess(null, "2026-12-09T00:00:00Z", now), now)).toBe(false); });
  it("active paid subscription wins", () => {
    const paid = { status: "active", price_id: "introductory_yearly", current_period_end: "2027-06-01T00:00:00Z", cancel_at_period_end: false };
    expect(pickAccess(paid, "2028-01-01T00:00:00Z", now)?.price_id).toBe("introductory_yearly");
  });
});
