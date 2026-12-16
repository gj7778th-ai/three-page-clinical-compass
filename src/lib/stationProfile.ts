import type { CceStation, OsceStation, RubricItem } from "./exam-types";

const GENERIC = /^(Communication & Consultation Skills|Clinical Information Gathering & Reasoning|Clinical Management & Safety-Netting|Professionalism, Whole-Person & Ethical Practice)$/;

/** Presentation-only mapping for practice feedback. Source stations and their clinical wording stay unchanged. */
function scaDomain(c: RubricItem): string {
  const text = `${c.group ?? ""} ${c.detail ?? ""} ${c.criterion}`.toLowerCase();
  if (/communication|consult|relating|\bice\b|ideas|concerns|expectations|empath|professional|ethical|shared|counsell|patient.centred|breaking bad|governance/.test(text)) return "Relating to others";
  if (/management|treat|safety|follow|prescrib|refer|disposition|risk|complex|certification|fitness|competing duties/.test(text)) return "Clinical management and medical complexity";
  return "Data gathering and diagnosis";
}

function mapRow(c: RubricItem, profileId: string): RubricItem {
  if (profileId === "mrcgp-sca") return { ...c, group: scaDomain(c) };
  const task = /^Task ([123])$/.exec(c.group ?? "");
  if (profileId === "facrrm-stamps" && task) return { ...c, group: `Management in the rural-remote context – question ${task[1]}` };
  return c;
}

/** Use case-specific anchors instead of the four generic overall domains when both exist.
 * SCA feedback is grouped under its three official domains; this remains practice self-assessment,
 * not the college's marking. StAMPS task groups use the corresponding official question areas. */
export function stationForProfile<T extends CceStation | OsceStation>(item: T, profileId: string): T {
  const specific = item.checklist.some((c) => !GENERIC.test(c.criterion));
  const dropGeneric = specific && (profileId === "fracgp-cce" || profileId === "mrcgp-sca");
  const convert = (rows: RubricItem[]) => rows.filter((c) => !dropGeneric || !GENERIC.test(c.criterion)).map((c) => mapRow(c, profileId));
  return {
    ...item,
    checklist: convert(item.checklist),
    ...(item.stages ? { stages: item.stages.map((s) => ({ ...s, checklist: convert(s.checklist) })) } : {}),
  };
}
