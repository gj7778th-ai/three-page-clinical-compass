import type { Plugin } from "vite";
export function syncSheetAssets(root?: string): { count: number; bytes: number };
export function sheetAssetsPlugin(): Plugin;