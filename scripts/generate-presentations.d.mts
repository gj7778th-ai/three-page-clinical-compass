export const MODEL: string;
export function checkSheet(doc: unknown, item: { n: number }): string[];
export function runBatch(o?: { root?: string; batch?: number; load?: boolean }): Promise<{ written: number[]; loaded: number; held: number[]; remaining: number }>;
