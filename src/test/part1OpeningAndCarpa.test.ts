import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { CHAT_GUIDES, GUIDE_READING_ORDER } from "@/lib/chatGuides";

const read = (p: string) => fs.readFileSync(p, "utf8");

describe("Part 1 opening", () => {
  it("lists the Shuttlecock Approach immediately before The Art of Consultation", () => {
    const slugs = GUIDE_READING_ORDER.map((g) => g.slug);
    expect(slugs.indexOf("shuttlecock-approach")).toBe(slugs.indexOf("art-of-consultation") - 1);
    expect(GUIDE_READING_ORDER).toHaveLength(CHAT_GUIDES.length);
    // Existing guide numbers come from CHAT_GUIDES order and must not move.
    expect(CHAT_GUIDES.findIndex((g) => g.slug === "art-of-consultation") + 1).toBe(18);
    expect(CHAT_GUIDES.findIndex((g) => g.slug === "shuttlecock-approach")).toBeGreaterThan(CHAT_GUIDES.findIndex((g) => g.slug === "emergency-upload-vancomycin"));
    const book = read("src/routes/book.tsx");
    expect(book.indexOf('slug: "shuttlecock-approach"')).toBeGreaterThan(-1);
    expect(book.indexOf('slug: "shuttlecock-approach"')).toBeLessThan(book.indexOf('slug: "art-of-consultation"'));
  });

  it("keeps the owner's five feather categories, five stages, picture and motto", () => {
    const html = read("public/chat-guides/shuttlecock-approach.html");
    for (const t of ["Common conditions", "Less common conditions", "Rare conditions", "Not-to-be-missed conditions", "Masquerades", "Identify the symptom", "Construct the differential diagnosis", "Assess each diagnostic possibility", "Narrow the differential", "Manage and follow up", "Start with the symptom. Explore the feathers. Follow the strands. Find the diagnosis.", "shuttlecock-approach.png"]) expect(html, t).toContain(t);
    expect(html).not.toMatch(/yellow/i);
  });
});

describe("remote clinic section of the orthopaedic guide", () => {
  const guide = read("public/chat-guides/emergency-orthopaedic-care.html");
  const section = guide.slice(guide.indexOf('<section id="carpa-remote">'));

  it("follows the original ten sections and carries its setting label and status", () => {
    expect(guide.indexOf("10. Checked references and scope")).toBeLessThan(guide.indexOf('id="carpa-remote"'));
    expect(section).toMatch(/remote clinics in central and northern Australia/);
    expect(section).toMatch(/not clinician approved/i);
  });

  it("prints doses with their page and flags the ciprofloxacin discrepancy", () => {
    expect(section).toMatch(/adult 2 g, child 50 mg\/kg\/dose up to 2 g, every 8 hours/);
    expect(section).toMatch(/20 mg\/kg up to 750 mg/);
    expect(section).toMatch(/12\.5 mg\/kg\/dose/);
    expect(section).toMatch(/Discrepancy inside the manual/);
    expect(section).toMatch(/maximum 10 mg/);
    expect(section).not.toMatch(/<img/);
  });

  it("is linked from the matching emergency sheets", () => {
    for (const id of ["EMG-046", "EMG-131", "EMG-132", "EMG-191"]) expect(read(`public/emergency/${id}.json`), id).toContain("/guide/emergency-orthopaedic-care#carpa-remote");
  });
});
