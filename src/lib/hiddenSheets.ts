import { getHiddenSheet } from "./hiddenSheets.functions";

/** Loads an unfinished-part sheet; null when the viewer is not the owner or an editor, or is signed out. */
export async function hiddenSheet<T>(bundle: "conditions" | "procedure-atlas" | "procedures", key: string): Promise<T | null> {
  try { const r = await getHiddenSheet({ data: { bundle, key } }); return r.json ? (JSON.parse(r.json) as T) : null; } catch { return null; }
}
