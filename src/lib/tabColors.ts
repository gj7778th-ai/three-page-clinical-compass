/** Coloured tab classes for pathway systems and guide groups (computed from names, nothing stored). */
const TABS = ["tab-1", "tab-2", "tab-3", "tab-4", "tab-5", "tab-6", "tab-7", "tab-8", "tab-9", "tab-10", "tab-11", "tab-12"];
export function tabFor(i: number): string { return TABS[i % TABS.length]!; }
