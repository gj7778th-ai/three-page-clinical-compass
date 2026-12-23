import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { EMERGENCY_MODULES } from "@/lib/emergencies";
import { CHAT_GUIDES } from "@/lib/chatGuides";

const html = readFileSync("public/chat-guides/emergency-action-plans.html", "utf8");
const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("Emergencies: resuscitation, anaphylaxis and asthma action plans", () => {
  it("is listed with the other Emergencies modules", () => {
    expect(EMERGENCY_MODULES).toContain("emergency-action-plans");
    expect(CHAT_GUIDES.find((g) => g.slug === "emergency-action-plans")?.group).toBe("Emergencies in Primary Care");
  });
  it("holds the three plans and shows the review status", () => {
    for (const id of ["ap-cpr", "ap-anaphylaxis", "ap-asthma", "ap-sources"]) expect(html).toContain(`id="${id}"`);
    expect(html).toContain('data-testid="emergency-review-status"');
    expect(text).toContain("AI-drafted, unreviewed. Not clinician approved.");
  });
  it("keeps the sourced resuscitation rules", () => {
    expect(text).toContain("30 chest compressions then 2 breaths (30:2)");
    expect(text).toContain("100 to 120 compressions per minute");
    expect(text).toContain("1 mg intravenous or intraosseous after the 2nd shock");
    expect(text).toContain("Amiodarone 300 mg directly after the 3rd shock");
    expect(text).toContain("10 micrograms per kilogram");
    expect(text).toContain("4 joules per kilogram");
    expect(text).toContain("3:1");
  });
  it("keeps the sourced anaphylaxis and asthma rules", () => {
    expect(text).toContain("0.01 mL per kilogram of 1:1,000, up to 0.5 mL per dose");
    expect(text).toContain("Repeat adrenaline after 5 minutes");
    expect(text).toContain("Do not let them stand or walk");
    expect(text).toContain("at least 4 hours after the last dose");
    expect(text).toContain("Do not use injectable promethazine");
    expect(text).toContain("Give 4 separate puffs");
    expect(text).toContain("Keep giving 4 puffs every 4 minutes");
    expect(text).toContain("adrenaline first, then the reliever");
  });
  it("links official plans instead of copying them, and marks unread sources", () => {
    expect(html).not.toMatch(/<img|<svg/);
    expect(html).toContain("https://www.anzcor.org/");
    expect(html).toContain("https://allergy.org.au/");
    expect(html).toContain("https://www.nationalasthma.org.au/");
    expect(text).toContain("Not read – link only");
  });
});
