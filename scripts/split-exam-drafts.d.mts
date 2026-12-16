export function sections(md: string): { heading: string; lines: string[]; stamps: boolean }[];
export function validateItem(type: string, item: any): string[];
export function splitAll(root: string, o?: { write?: boolean }): { items: { id: string; type: string; source: string; file: string; title: string; problems: string[] }[]; skipped: { id: string; reason: string }[] };
