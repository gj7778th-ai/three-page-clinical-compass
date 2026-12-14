/** Remembers which Book chapter the reader opened a page from, so every page can offer "Back to chapter". */
const KEY = "gpa-last-chapter";
export function rememberChapter(hash: string) { try { sessionStorage.setItem(KEY, hash); } catch { /* private mode */ } }
export function lastChapter(): string { try { return sessionStorage.getItem(KEY) ?? ""; } catch { return ""; } }
