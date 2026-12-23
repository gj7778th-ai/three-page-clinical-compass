/**
 * Candidate-facing station wording before submission (owner, 23 Dec 2026): a task or prompt must never name the
 * diagnosis or list the problems. Display-time only: bank files, marking and the post-submit view keep the original words.
 */
const STOP = new Set("explain explaining discuss discussing manage managing management assess assessing assessment counsel counselling approach suspected possible acute chronic new review follow up patient pregnancy pregnant child children adult older elderly man woman boy girl infant baby teenager adolescent rural remote telehealth the a an and or of in on with for to at by from after before during about request requesting results result test tests abnormal incidental first presentation presenting care plan initial emergency urgent history examination investigation investigations treatment diagnosis diagnose recognise recognition advice breaking bad news consultation station case scenario mild moderate severe recurrent persistent early late primary secondary unexplained general practice clinic who has is not vs versus pain stamps adaptation".split(" "));
/** Single words that are a diagnosis by themselves. */
const DISEASE_WORD = /(itis|osis|aemia|emia|oma|pathy|sepsis|anaphylaxis|fracture|infarction|embolism|haemorrhage|stroke|pneumonia|ectopic|eclampsia|ketoacidosis|overdose|poisoning|abscess|torsion|dissection|pneumothorax|dislocation|intussusception|epiglottitis|croup|asthma|syndrome|cancer|carcinoma|melanoma|diabetes|thrombosis|ischaemia|dehydration)$/i;
const GIVEAWAY = /^\s*(?:recogni[sz]e|identify|diagnose|confirm|suspect|consider|detect|name)\b/i;
export const OPEN_DIAGNOSIS_TASK = "Say what you think is going on and how serious it is, and give your reasons.";
export const INDIRECT_PROMPT = "Examiner: \"Is there anything else you would like to ask, check or explain before we move on?\"";

/** Condition wording taken from the station title: multi-word phrases and single disease words. */
export function diagnosisTerms(title: string): string[] {
  const words = title.match(/[A-Za-z][A-Za-z'’-]+/g) ?? [];
  const out = new Set<string>();
  let run: string[] = [];
  const flush = () => { if (run.length > 1) out.add(run.join(" ")); run.filter((w) => DISEASE_WORD.test(w)).forEach((w) => out.add(w)); run = []; };
  for (const w of words) { if (STOP.has(w.toLowerCase())) flush(); else run.push(w); }
  flush();
  return [...out].sort((a, b) => b.length - a.length);
}
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** One task or prompt line with the diagnosis taken out. */
export function concealLine(line: string, title: string): string {
  if (GIVEAWAY.test(line)) return OPEN_DIAGNOSIS_TASK;
  let out = line;
  for (const term of diagnosisTerms(title)) out = out.replace(new RegExp(`\\b(?:(?:possible|suspected|likely|evolving|ruptured|acute)\\s+)*${escape(term)}\\b`, "gi"), "this presentation");
  return out.replace(/\b(?:for|of) this presentation\b/gi, "for this presentation").replace(/(this presentation)(?:\s+(?:and|or|,)\s+this presentation)+/gi, "$1");
}
/** Multi-line task text; repeated open questions collapse to one. */
export function concealTask(task: string, title: string): string {
  const seen = new Set<string>();
  return task.split("\n").map((l) => concealLine(l, title)).filter((l) => (l === OPEN_DIAGNOSIS_TASK ? !seen.has(l) && !!seen.add(l) : true)).join("\n");
}
/** A prompt is an indirect examiner question; anything that is not a question, or that still names the condition, becomes the neutral cue. */
export function concealPrompt(prompt: string, title: string): string {
  const p = prompt.trim();
  if (!p || !p.includes("?")) return INDIRECT_PROMPT;
  return concealLine(p, title) === p ? p : INDIRECT_PROMPT;
}
