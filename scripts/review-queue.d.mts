export type QueueItem = { id: string; type: "condition" | "presentation" | "exam"; n: number; label: string; title: string; file: string; ready: boolean; problems: string[]; status: "unreviewed" | "approved" | "rejected" };
export function buildQueue(root: string): QueueItem[];
export function readReview(root: string): Record<string, { status: string; reviewedAt: string }>;
export function setReview(root: string, id: string, status: string): { status: string; reviewedAt: string };
export function loadApproved(root: string, opts?: { write?: boolean }): { loadable: string[]; blocked: { label: string; problems: string[] }[]; written: number };
