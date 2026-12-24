import { readFileSync } from "node:fs";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children?: ReactNode }) => <a>{children}</a>,
  useHydrated: () => true, useNavigate: () => () => {}, useRouter: () => ({}), useLocation: () => ({ pathname: "/" }),
}));
vi.mock("@/lib/owner", async (orig) => ({
  ...(await orig<Record<string, unknown>>()),
  useAllOverrides: () => ({ data: [] }), useOverride: () => ({ data: null }), useIsOwner: () => false, useIsOwnerOnly: () => false, useRole: () => ({ data: null }),
}));

import { MixedSheet } from "@/components/MixedSheet";
import { MasterSheet } from "@/components/MasterSheet";
import { mixedGroup } from "@/lib/mixedSheets";
import { usesMasterTemplate } from "@/lib/masterTemplate";
import { workKind, WORK_GROUP, stageTwo, decisionOptions } from "@/lib/workInjury";
import { adaptiveQuestion, ADAPTIVE_THIRD } from "@/lib/complaintQuestions";
import { MERGED_INTO } from "@/lib/chapters";
import type { Presentation } from "@/lib/presentations";

const load = (n: number) => { const p = JSON.parse(readFileSync(`src/data/pres/${String(n).padStart(4, "0")}.json`, "utf8")); p.number = n; return p as Presentation; };
const plain = (node: React.ReactElement) => renderToStaticMarkup(node).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("work-related presentations (owner, 24 Dec 2026)", () => {
  it("a new physical work injury keeps the clinical layout, adds work questions and ends with the certificate", () => {
    const p = load(501);
    expect(workKind(501)).toBe("initial");
    expect(usesMasterTemplate(p)).toBe(true);
    const html = plain(<MasterSheet p={p} />);
    expect(html).toContain("Work injury – add to the history");
    expect(html).toContain("Chronology of events");
    expect(html.indexOf("Work injury – add to the history")).toBeLessThan(html.indexOf("Workers compensation certificate – after the clinical assessment"));
    expect(html).toContain("fit for suitable duties with stated restrictions");
  });
  it("a review of a physical injury uses the brief three-stage layout with tests, medicines, operations and rehabilitation", () => {
    for (const n of [521, 524, 526, 528, 1405, 1407, 1411]) {
      const p = load(n);
      expect(usesMasterTemplate(p), `sheet ${n}`).toBe(false);
      expect(mixedGroup(p), `sheet ${n}`).toBe(WORK_GROUP.review);
    }
    const html = plain(<MixedSheet p={load(524)} />);
    for (const s of ["Chronology since the last visit", "Assessments since the last visit", "Medicines", "Operations and procedures", "Rehabilitation", "Progress certificate"]) expect(html).toContain(s);
    expect(html.indexOf("Stage 1")).toBeLessThan(html.indexOf("Stage 2"));
    expect(html.indexOf("Stage 2")).toBeLessThan(html.indexOf("Stage 3"));
  });
  it("work stress and bullying take a mental health approach: risk first, mental state, no ABCDE", () => {
    for (const n of [513, 514, 516, 515]) {
      const p = load(n);
      expect(usesMasterTemplate(p), `sheet ${n}`).toBe(false);
      const html = plain(<MixedSheet p={p} />);
      expect(html, `sheet ${n}`).toContain("Mental health assessment with work-related additions");
      expect(html, `sheet ${n}`).toContain("Mental state examination");
      expect(html, `sheet ${n}`).not.toContain("Emergency assessment — full detail");
      expect(html, `sheet ${n}`).toContain("Work factors");
    }
    expect(plain(<MixedSheet p={load(515)} />)).toContain("the doctor does not determine whether bullying occurred");
  });
  it("merges the duplicate workplace injury sheets", () => {
    expect(MERGED_INTO[1862]).toBe(501);
    expect(MERGED_INTO[525]).toBe(524);
  });
});

describe("mixed consultations, stage 2 and stage 3", () => {
  it("covers chronology, past history, tests and specialist reviews, medicines, operations and rehabilitation", () => {
    const areas = stageTwo("Centrelink, disability and carer evidence", 1401).map((x) => x.area).join(" | ");
    for (const s of ["Chronology", "Past history", "Assessments", "Medicines", "Operations", "Rehabilitation"]) expect(areas).toContain(s);
  });
  it("does not ask a traveller about rehabilitation", () => {
    const areas = stageTwo("Travel health assessment and advice", 602).map((x) => x.area).join(" | ");
    expect(areas).toContain("Chronology and plans");
    expect(areas).not.toMatch(/Rehabilitation|Operations/);
  });
  it("ends in a stated outcome", () => {
    expect(decisionOptions("Centrelink, disability and carer evidence", 1401)).toHaveLength(5);
    expect(plain(<MixedSheet p={load(1401)} />)).toContain("The visit ends in one of these");
  });
});

describe("third history question", () => {
  it("adapts to the problem and is never a fixed timing question", () => {
    expect(adaptiveQuestion("I have chest pain")).toBe(ADAPTIVE_THIRD);
    expect(adaptiveQuestion("I fell at work and hurt myself")).toBe("Take me through exactly how it happened.");
    expect(adaptiveQuestion("I fainted")).toBe("What do you remember from just before, during and after?");
    for (const t of ["I have chest pain", "I have a rash", "I feel dizzy", "I have chronic back pain"]) expect(adaptiveQuestion(t)).not.toMatch(/when did it start|how long have you had/i);
    const html = plain(<MasterSheet p={load(26)} />);
    expect(html).toContain("Tell me more about it.");
    expect(html).not.toContain("When did it start?");
  });
});
