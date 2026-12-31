import type { ManagedRow } from "./mergedManagement";

/** A reference to another row or column is not clinical content for this cell. */
export function crossReferenceText(value?: string): boolean {
  const text = value?.trim() ?? "";
  return /^(?:↑|↓|↔|→)$/.test(text) || /\b(?:as above|as below|as per above|as per below|same as above|same as below|ditto)\b|\b(?:see|refer to)\s+(?:the\s+)?(?:row|column|condition|management|investigations?|expected findings?|cardinal features?|adult dose|medication|step\s*\d+|above|below)\b|\b(?:see|refer to)\s+(?:the\s+)?(?:(?:cardinal\s+)?features?|discriminat\w+(?:\s+clues?)?|distinguishing\s+clues?|tests?|treatment|disposition)\s*(?:columns?\s*)?(?:$|[.;,)])/i.test(text);
}

/** Presence is not clinical verification; placeholders and cross-references never count as complete. */
export function suppliedClinicalText(value?: string): boolean {
  return !!value?.trim() && !crossReferenceText(value) && !/^(?:—|-|not (?:supplied|specified|reviewed|entered|established)|unknown|pending|condition-specific management awaits|see step\s*12)/i.test(value.trim());
}

/** Audit the cells the reader actually sees, including initial-management treatment notes. */
export function emptyDiagnosticColumns(row: ManagedRow): string[] {
  return (["features", "discriminator", "tests", "expected", "management", "disposition"] as const).filter(field =>
    !suppliedClinicalText(row[field]) && !(field === "management" && row.treatments?.some(t => suppliedClinicalText(t.note)))
  );
}

export function missingManagementColumns(row: ManagedRow): string[] {
  if (row.tier === "masquerade") return [];
  const missing: string[] = [];
  for (const field of ["features", "discriminator", "tests", "expected"] as const) if (!suppliedClinicalText(row[field])) missing.push(field);
  if (!suppliedClinicalText(row.management) && !row.treatments?.some(t => suppliedClinicalText(t.note))) missing.push("initialManagement");
  const options = row.treatments?.flatMap(t => t.rows) ?? [];
  for (const field of ["drug", "dose", "se", "caution"] as const) {
    if (!options.length || options.some(option => !suppliedClinicalText(option[field]))) missing.push(field);
  }
  if (!suppliedClinicalText(row.disposition)) missing.push("disposition");
  return missing;
}