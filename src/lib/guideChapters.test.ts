import { describe, expect, it } from "vitest";
import { appendStandaloneChapters, standaloneGuides } from "./guideChapters";
import { SKILLS, skills } from "./chapters";
import { chatGuide } from "./chatGuides";
import { existsSync } from "node:fs";

describe("Part 3 standalone guide integration", () => {
  it("places all formerly loose destinations in numbered chapters", () => {
    expect(standaloneGuides.length).toBeGreaterThanOrEqual(28);
    const slugs = skills.flatMap((chapter) => chapter.ref ? [chapter.ref.slug] : []);
    for (const guide of standaloneGuides) expect(slugs.filter((slug) => slug === guide.slug)).toHaveLength(1);
  });
  it("preserves every existing skill identifier and appends new identifiers continuously", () => {
    const existing = SKILLS.flatMap((chapter) => chapter.topics);
    const numbered = skills.flatMap((chapter) => chapter.topics);
    expect(numbered.slice(0, existing.length).map((topic) => topic.t)).toEqual(existing);
    expect(numbered.map((topic) => topic.seq)).toEqual(Array.from({ length: numbered.length }, (_, index) => index + 1));
  });
  it("registers the standalone investigation result guides and their source HTML", () => {
    for (const slug of ["pathology-results", "imaging-results"]) {
      expect(chatGuide(slug)).toBeDefined();
      expect(existsSync(`public/chat-guides/${slug}.html`)).toBe(true);
      expect(skills.filter((chapter) => chapter.ref?.slug === slug)).toHaveLength(1);
    }
  });
  it("does not duplicate already registered guides", () => {
    const base = [{ name: "Sleep", topics: ["Sleep assessment"], ref: { slug: "sleep-medicine", label: "Sleep" } }];
    const result = appendStandaloneChapters(base);
    expect(result.filter((chapter) => chapter.ref?.slug === "sleep-medicine")).toHaveLength(1);
    expect(result[0]).toBe(base[0]);
  });
});