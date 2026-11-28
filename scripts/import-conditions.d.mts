export type ConditionImportReport = {
  accepted: { file: string; id: number; filename: string; bytes: Uint8Array }[];
  skipped: { file: string; id: number; reason: string }[];
  errors: { file: string; error: string }[];
};
export function inspectConditionImport(root: string, directory: string): ConditionImportReport;
export function applyConditionImport(root: string, report: ConditionImportReport): number;
