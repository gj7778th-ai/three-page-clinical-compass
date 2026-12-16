import { describe, it, expect } from "vitest";
import { isFollowUpDue } from "@/lib/reviewLog";
const now = new Date("2026-12-01T10:00:00");
describe("isFollowUpDue", () => {
  it("overdue dates are due", () => expect(isFollowUpDue("2026-11-01", now)).toBe(true));
  it("within 30 days is due", () => expect(isFollowUpDue("2026-12-20", now)).toBe(true));
  it("beyond 30 days is not due", () => expect(isFollowUpDue("2027-02-01", now)).toBe(false));
  it("no date is not due", () => expect(isFollowUpDue(null, now)).toBe(false));
});
