import { describe, expect, it } from "vitest";
import { parseCitation, reviewState, nextReviewDue } from "@/lib/citations";
const now = new Date("2026-12-01");
describe("citations", () => {
  it("uses the latest year and the publisher home page", () => {
    const c = parseCitation("Therapeutic Guidelines: Endocrinology, 2023", now);
    expect(c.year).toBe(2023); expect(c.url).toBe("https://www.tg.org.au/"); expect(c.flag).toBeNull();
  });
  it("flags missing, impossible and old years", () => {
    expect(parseCitation("Murtagh's General Practice", now).flag).toBe("no-year");
    expect(parseCitation("Some guide 2031", now).flag).toBe("check-year");
    expect(parseCitation("RACGP Red Book 9th Ed, 2016", now).flag).toBe("may-be-superseded");
  });
  it("makes a review due two years later", () => {
    expect(nextReviewDue("2024-06-01").getFullYear()).toBe(2026);
    expect(reviewState("2024-06-01", now)).toBe("overdue");
    expect(reviewState("2025-06-01", now)).toBe("current");
    expect(reviewState(null, now)).toBe("not-reviewed");
  });
});
