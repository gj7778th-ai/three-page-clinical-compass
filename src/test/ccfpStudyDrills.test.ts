import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
describe("additional CCFP study material",()=>{
 it("has twelve paired-problem drills with three prompts and bounded written practice",()=>{
  const doc=new DOMParser().parseFromString(readFileSync("public/chat-guides/exam-guide-ccfp.html","utf8"),"text/html");
  const drills=doc.querySelectorAll("#ccfp-paired-practice > details.ccfp-drill");
  expect(drills).toHaveLength(12);
  for(const drill of drills){expect(drill.querySelector(":scope > ol")?.children.length).toBe(3);expect(drill.textContent).toContain("List THREE");expect(drill.textContent).toContain("not a CFPC SAMP item");expect(drill.textContent).toContain("not an official scoring rubric");}
 });
});
