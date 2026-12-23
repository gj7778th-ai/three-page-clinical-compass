import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";
import { describe, it, expect, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { placeOfTest, splitInvestigations, ecgIndicated, isAmbiguousTest, isUnrecognisedTest, STEP5_TITLE, STEP6_TITLE, STEP7_TITLE, STEP8_TITLE, STEP9_TITLE } from "./investigationSplit";
import type { Presentation } from "./presentations";
vi.mock("@tanstack/react-router", async importOriginal => ({ ...await importOriginal<typeof import("@tanstack/react-router")>(), useHydrated: () => false, Link: ({children}: {children: ReactNode}) => <span>{children}</span> }));
vi.mock("@/lib/owner", () => ({useAllOverrides: () => ({data: []}), useIsOwner: () => false, useIsOwnerOnly: () => false}));
vi.mock("@/components/SheetOpening", () => ({SheetOpening: () => null}));
vi.mock("@/components/SheetBanner", () => ({SheetBanner: () => null}));
vi.mock("@/components/TemplateDetails", () => ({TemplateDetails: () => null}));
vi.mock("@/components/ConsultDomains", () => ({ConsultDomains: () => null}));
vi.mock("@/components/ZoomImage", () => ({ZoomImage: ({src, alt}: {src: string; alt: string}) => <img src={src} alt={alt} />}));
import { SheetExam } from "@/components/Sheets";
import { MasterSheet } from "@/components/MasterSheet";
import { ClinicalModules } from "@/components/ModifiedPresentation";
const chest = JSON.parse(readFileSync("src/data/pres/0026.json", "utf8")) as Presentation;
const abdomen = JSON.parse(readFileSync("src/data/pres/0081.json", "utf8")) as Presentation;
const dom = (node: ReactNode) => {
  const el = document.createElement("div");
  el.innerHTML = renderToStaticMarkup(<QueryClientProvider client={new QueryClient()}>{node}</QueryClientProvider>);
  return el;
};
const section = (el: HTMLElement, n: number) => {
  const result = el.querySelector<HTMLElement>(`section[data-step="${n}"]`);
  expect(result, `Step ${n}`).not.toBeNull();
  return result!;
};
const headings = [STEP5_TITLE, STEP6_TITLE, STEP7_TITLE, STEP8_TITLE, STEP9_TITLE];
describe("shared clinical investigation sequence", () => {
  it.each([
    ["12-Lead Electrocardiogram (ECG)", "office"], ["Capillary blood glucose", "office"],
    ["Blood pressure", "office"], ["Point-of-Care Urine Drug Screen (UDS)", "office"], ["Urine beta-hCG (Point-of-Care)", "office"], ["ECG (resting) and troponin", "further"], ["Point-of-Care CT angiography", "further"], ["Urine pregnancy test", "office"], ["Bedside ultrasound", "office"], ["POCUS", "office"],
    ["Abdominal ultrasound", "further"], ["High-sensitivity troponin", "further"], ["Exercise ECG", "further"],
    ["ECG and troponin", "further"], ["PHQ-9 questionnaire", "assessment"], ["Alvarado score", "assessment"],
  ])("places %s in %s", (name, target) => expect(placeOfTest(name)).toBe(target));
  it("preserves every row exactly once and keeps order within each destination", () => {
    const rows = [{test:"ECG", detail:"Original 1"}, {test:"Serum lipase", detail:"Original 2"}, {test:"PHQ-9 questionnaire", detail:"Original 3"}, {test:"Urinalysis", detail:"Original 4"}];
    const {office, further, assessments} = splitInvestigations(rows);
    expect(office).toEqual([rows[0], rows[3]]); expect(further).toEqual([rows[1]]); expect(assessments).toEqual([rows[2]]);
    for (const r of rows) expect([...office, ...further, ...assessments].filter(x => x === r)).toHaveLength(1);
  });
  it("keeps unknown and combined wording for review, not invented rows", () => {
    expect(isUnrecognisedTest("Unspecified special study")).toBe(true);
    expect(isAmbiguousTest("ECG and troponin")).toBe(true);
    expect(splitInvestigations([{test:"Unspecified special study"}]).further).toEqual([{test:"Unspecified special study"}]);
    expect(splitInvestigations(undefined)).toEqual({office:[], further:[], assessments:[]});
  });
  it("does not infer ECG exhibits merely from a cardiovascular title", () => {
    expect(ecgIndicated({investigations: [{test:"Serum lipase"}]})).toBe(false);
    expect(ecgIndicated({title:"I have chest pain.", investigations: [{test:"12-lead ECG"}]})).toBe(true);
    for (const title of ["Doctor, I fainted and passed out", "Doctor, I have collapsed.", "I may have swallowed a poisonous substance", "My family member took an overdose", "Doctor, I have symptoms of hypothermia after cold exposure", "Doctor, i have symptoms of heat exhaustion", "Doctor, the laboratory says my potassium is dangerously high", "My child nearly drowned", "I have palpitations."])
      expect(ecgIndicated({title, investigations: [{test:"12-lead ECG"}]}), title).toBe(true);
    for (const title of ["My nose keeps running.", "I have pain in my arm and hand.", "Doctor, I have an ulcer or sore in my mouth", "My toddler has delayed speech", "I am concerned that unconscious bias affected my care", "Centrelink medical certificate requests"])
      expect(ecgIndicated({title, investigations: [{test:"12-lead ECG"}], ecgPatterns: ["af"]}), title).toBe(false);
    expect(ecgIndicated({title:"Doctor, I have collapsed.", positiveFindings:{ecg:[{finding:"Source ECG finding"}]}})).toBe(true);
  });
  for (const [label, element, p] of [["chest master", <MasterSheet p={chest} />, chest], ["abdominal clinical", <SheetExam p={abdomen} />, abdomen]] as const) {
    it(`${label}: renders Steps 5–9 in order with actual rows and retains Step 10`, () => {
      const el = dom(element);
      expect([...el.querySelectorAll("section[data-step]")].map(x => x.getAttribute("data-step")).filter(x => ["5","6","7","8","9"].includes(x ?? ""))).toEqual(["5","6","7","8","9"]);
      headings.forEach((title, i) => expect(section(el, i+5).querySelector("h3")?.textContent).toContain(title));
      const groups = splitInvestigations(p.investigations);
      for (const [n, rows] of [[5, groups.office], [6, groups.assessments], [7, groups.further]] as const) for (const row of rows) {
        expect(section(el, n).textContent).toContain(row.test);
        expect(section(el, n).textContent).toContain(row.detail);
        for (const other of [5, 7].filter(x => x !== n)) expect([...section(el, other).querySelectorAll('td[data-label="Investigation"]')].map(x => x.textContent)).not.toContain(row.test);
      }
      for (const row of p.positiveFindings?.bloods ?? []) expect(section(el, 8).textContent).toContain(row.result);
      for (const row of p.positiveFindings?.imaging ?? []) expect(section(el, 9).textContent).toContain(row.finding);
      for (const row of p.riskTool?.rows ?? []) for (const cell of row) expect(section(el, 6).textContent).toContain(cell);
      for (const text of p.pathway) expect(section(el, 10).textContent).toContain(text);
      if (p.number === 26) for (const n of [15,16,17,18,19]) section(el,n);
    });
  }
  it("empty clinical sections retain their number and do not manufacture ECG or scores", () => {
    const p = {...abdomen, investigations:[], positiveFindings:undefined, ecgPatterns:[], riskTool:undefined} as unknown as Presentation;
    const el = dom(<SheetExam p={p} />);
    for (const n of [5,6,7,8,9]) section(el,n);
    expect(section(el,5).textContent).not.toContain("Normal sinus rhythm");
    expect(section(el,6).textContent).toContain("No structured risk tool supplied");
  });
  it("only activated investigations on mixed/advisory sheets receive clinical cards", () => {
    const disabled = {...abdomen, presentationCategory:"C", activatedModules:["legal"]} as Presentation;
    expect(dom(<ClinicalModules p={disabled} />).querySelector('[data-step="5"]')).toBeNull();
    const enabled = {...disabled, activatedModules:["investigations"]} as Presentation;
    const el = dom(<ClinicalModules p={enabled} />);
    for (const n of [5,6,7,8,9]) section(el,n);
  });
});

import { HistoryFull } from "@/components/HistoryFull";
describe("history question placement", () => {
 it("retains history questions and moves background and medication rows to Step 2B", () => {
  const p={...abdomen,discriminators:[{question:"Are you taking anticoagulants?",cause:"Source medicine cue",positive:"Original positive",followUp:"Original follow-up"},{question:"Have you ever had surgery on your abdomen?",cause:"Source surgery cue",positive:"Original surgical cue",followUp:""},{question:"Does the pain move to the right lower abdomen?",cause:"Source symptom cue",positive:"Original symptom cue",followUp:""}],history:{mnemonic:"SOURCE",items:[{letter:"M",label:"Medicines",question:"What medicines do you take?"}]},template:{historyQuestions:[{area:"Past history",q:"Have you ever had surgery?",why:"Original detailed meaning"}]}} as Presentation;
  const el=dom(<HistoryFull p={p} nc={false} />);
  const a=el.querySelector('[data-step="2A"]')!,b=el.querySelector('[data-step="2B"]')!;
  expect(a.textContent).toContain("Does the pain move to the right lower abdomen?");
  for(const q of ["Are you taking anticoagulants?","Have you ever had surgery on your abdomen?","What medicines do you take?","Have you ever had surgery?"]){expect(b.textContent).toContain(q);expect(a.textContent).not.toContain(q);}
  expect(b.textContent).toContain("Original detailed meaning");expect(b.textContent).toContain("Original follow-up");
 });
});
