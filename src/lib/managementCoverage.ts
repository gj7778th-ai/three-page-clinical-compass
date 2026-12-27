import type { ManagedRow } from "./mergedManagement";

/** Presence is not clinical verification; placeholders never count as complete. */
export function suppliedClinicalText(value?: string): boolean {
  return !!value?.trim() && !/^(?:—|-|not (?:supplied|specified|reviewed|entered|established)|unknown|pending|condition-specific management awaits|see step\s*12)/i.test(value.trim());
}

export function missingManagementColumns(row: ManagedRow): string[] {
  if (row.tier === "masquerade") return [];
  const missing: string[] = [];
  if (!suppliedClinicalText(row.features) && !suppliedClinicalText(row.discriminator)) missing.push("features");
  if (!suppliedClinicalText(row.tests) && !suppliedClinicalText(row.expected)) missing.push("investigations");
  if (!suppliedClinicalText(row.management) && !row.treatments?.some(t => suppliedClinicalText(t.note))) missing.push("initialManagement");
  const options = row.treatments?.flatMap(t => t.rows) ?? [];
  for (const field of ["drug", "dose", "se", "caution"] as const) {
    if (!options.length || options.some(option => !suppliedClinicalText(option[field]))) missing.push(field);
  }
  if (!suppliedClinicalText(row.disposition)) missing.push("disposition");
  return missing;
}