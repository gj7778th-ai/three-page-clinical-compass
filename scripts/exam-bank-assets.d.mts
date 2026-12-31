import type { Plugin } from 'vite';
export function isPrivateExamAsset(rel: string): boolean;
export function privateExamFiles(base: string): string[];
export function stripPrivateExamFiles(dir: string): number;
export function examBankAssetsPlugin(): Plugin;
export function syncExamPublic(root?: string): string[];
