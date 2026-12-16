export type ImportReport = {
  accepted: { file: string; id: number; filename: string; bytes: Uint8Array }[];
  skipped: { file: string; id: number; reason: string }[];
  errors: { file: string; error: string }[];
};
export function inspectImport(root: string, directory: string): ImportReport;
export function applyImport(root: string, report: ImportReport): number;