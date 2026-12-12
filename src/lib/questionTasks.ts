import type { Item } from "./examStudio";

// Classify only task/lead-in wording, never answers or explanations.
export const QUESTION_TASKS = [
  ["diagnosis", "Most likely diagnosis", /diagnos|differential/i],
  ["cause", "Cause, organism or mechanism", /caus(?:e|ative)|organism|aetiolog|etiolog|mechanism|pathophysiolog/i],
  ["history", "Focused history / information gathering", /history|historical|ask .*question|information .*gather/i],
  ["examination", "Examination / bedside assessment", /examin|physical sign|bedside assessment/i],
  ["investigation", "Investigation / next test", /investigat|diagnostic test|next test/i],
  ["initial-investigation", "Initial investigation", /initial investigat|first.*(?:test|investigat)/i],
  ["confirmatory-investigation", "Confirmatory investigation", /confirm.*(?:test|investigat|diagnos)|(?:test|investigat).*confirm/i],
  ["interpretation", "Interpret results, ECG, imaging or statistics", /interpret|meaning of|sensitivity|specificity|likelihood ratio|number needed/i],
  ["management", "Management / next step", /management|next step|clinical actions|priority actions|clinical priorities/i],
  ["initial-management", "Initial management", /initial management|first.*(?:action|management|step)/i],
  ["further-management", "Further management / response to treatment", /further management|subsequent|following.*treatment|after.*treatment|response to treatment/i],
  ["emergency", "Emergency stabilisation / urgent priorities", /stabili[sz]|resuscitat|emergency|urgent|immediate/i],
  ["treatment", "Treatment / medicine choice", /treat|therap|medicine|medication|drug/i],
  ["prescribing safety", "Prescribing safety / interactions / adverse effects", /adverse|side.effect|interaction|contraindicat|prescribing safety|medicine.*responsible/i],
  ["dose", "Dose, route or duration", /dos(?:e|ing)|route of|duration of|titrate/i],
  ["referral", "Referral, admission, escalation or retrieval", /refer|admi(?:t|ssion)|escalat|retriev|transfer/i],
  ["monitoring", "Monitoring / follow-up / review", /monitor|follow.up|review|reassess/i],
  ["prevention", "Prevention / screening / immunisation", /prevent|screen|immuni[sz]|vaccin/i],
  ["risk", "Risk, severity or prognosis", /risk|severity|prognos|complication/i],
  ["communication", "Counselling / communication / shared decisions", /counsell?|communicat|explain|shared decision|educat/i],
  ["legal/ethical", "Ethics, consent, capacity or medicolegal action", /ethic|legal|consent|capacity|confidential|certificat|fitness to drive/i],
  ["safeguarding", "Safeguarding / cultural safety", /safeguard|child protection|cultural|abuse|neglect/i],
  ["procedure", "Procedure / practical technique", /procedure|technique|perform/i],
  ["other", "Other / unclassified tasks", /$^/],
] as const;

export function taskTypes(item: Item): Set<string> {
  const types = new Set<string>();
  const explicit = String(item["question_type"] ?? "").toLowerCase();
  if (QUESTION_TASKS.some(([id]) => id === explicit) && explicit !== "other") types.add(explicit);
  const questions = Array.isArray(item["questions"]) ? item["questions"] : [];
  const prompts = [item["task"], item["lead_in"], ...questions.map((q: unknown) => q && typeof q === "object" ? (q as Record<string, unknown>)["prompt"] : "")].filter((v) => typeof v === "string" && v).join(" ");
  // MCQ lead-ins are often embedded at the end of the scenario.
  const scenario = String(item["scenario"] ?? item["stem"] ?? item["brief"] ?? "");
  const lead = scenario.match(/(?:what|which|select|identify|choose|how)\b[^?\n]*\?/gi)?.join(" ") ?? "";
  const wording = prompts + " " + lead;
  for (const [id, , pattern] of QUESTION_TASKS) if (pattern.test(wording)) types.add(id);
  if (types.has("initial-investigation") || types.has("confirmatory-investigation")) types.add("investigation");
  if (["initial-management", "further-management", "emergency", "referral", "monitoring"].some((id) => types.has(id))) types.add("management");
  if (types.has("dose") || types.has("prescribing safety")) types.add("treatment");
  if (!types.size) types.add("other");
  return types;
}

export const matchesTask = (item: Item, type: string) => type === "all" || taskTypes(item).has(type);