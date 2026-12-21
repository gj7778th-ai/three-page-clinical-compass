import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { procedureLookupKey, canonicaliseProcedureSheet } from "./procedureStorageKeys";

export type HiddenBundle = "conditions" | "procedure-atlas" | "procedures";
const cache = new Map<HiddenBundle, { at: number; data: Record<string, unknown> }>();

/** Reads one sheet from a private storage bundle (uploaded by scripts/upload-hidden-sheets.py); cached for 10 minutes per server instance. */
export async function readHiddenSheet(bundle: HiddenBundle, key: string): Promise<unknown | null> {
  let hit = cache.get(bundle);
  if (!hit || Date.now() - hit.at > 600_000) {
    const { data, error } = await supabaseAdmin.storage.from("hidden-sheets").download(`${bundle}.json`);
    if (error || !data) { console.error("hidden sheet bundle unavailable", bundle, error?.message); throw new Error("Sheet library unavailable"); }
    hit = { at: Date.now(), data: JSON.parse(await data.text()) as Record<string, unknown> };
    cache.set(bundle, hit);
  }
  if (bundle === "procedure-atlas") {
    const value = hit.data[key] ?? hit.data[procedureLookupKey(key)] ?? null;
    return canonicaliseProcedureSheet(key,value);
  }
  return hit.data[key] ?? null;
}

export async function isEditorUser(userId: string): Promise<boolean> {
  const { data } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", userId).in("role", ["admin", "moderator"]).limit(1);
  return (data ?? []).length > 0;
}
