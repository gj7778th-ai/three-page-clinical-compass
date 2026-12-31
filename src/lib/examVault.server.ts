import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { COURSE_PRICE_IDS } from "@/lib/courses";
import { isActiveSub, pickAccess, type SubRow } from "@/lib/subscription";

export type ExamAccessLevel = "editor" | "subscriber" | null;

/** Decided on the server from the saved role, subscription and free-access records; the browser's answer is never trusted. */
export async function examAccessLevel(userId: string, environment: "sandbox" | "live"): Promise<ExamAccessLevel> {
  const { data: roles } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", userId).in("role", ["admin", "moderator"]).limit(1);
  if ((roles ?? []).length > 0) return "editor";
  const { data: sub } = await supabaseAdmin.from("subscriptions").select("status,price_id,current_period_end,cancel_at_period_end")
    .eq("user_id", userId).eq("environment", environment).not("price_id", "in", `(${COURSE_PRICE_IDS.join(",")})`)
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  const paid = (sub as SubRow | null) ?? null;
  if (isActiveSub(paid)) return "subscriber";
  const { data: free } = await supabaseAdmin.from("free_access").select("ends_at").eq("user_id", userId).order("ends_at", { ascending: false }).limit(1).maybeSingle();
  return isActiveSub(pickAccess(paid, free?.ends_at ?? null)) ? "subscriber" : null;
}

/** One-hour private addresses for the requested exam files; a file that does not exist maps to null. */
export async function signExamPaths(paths: string[]): Promise<Record<string, string | null>> {
  const out: Record<string, string | null> = Object.fromEntries(paths.map((p) => [p, null]));
  if (!paths.length) return out;
  const { data, error } = await supabaseAdmin.storage.from("exam-bank").createSignedUrls(paths, 3600);
  if (error || !data) { console.error("exam bank addresses unavailable", error?.message); throw new Error("Exam bank unavailable"); }
  for (const row of data) if (row.path && row.signedUrl && !row.error) out[row.path] = row.signedUrl;
  return out;
}
