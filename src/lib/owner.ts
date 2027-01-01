import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type OverrideKind = "presentation" | "condition" | "reference" | "guide" | "pathway" | "gp-aid" | "exam" | "history" | "procedure" | "atlas-picture" | "exam-item" | "plate-link";
export type Override = { kind: string; key: string; status: string; review_note: string | null; body: string | null; deleted: boolean; updated_at: string; reviewed_at?: string | null };

export type Role = "owner" | "editor" | null;

/** Picks the strongest role from user_roles rows: admin = owner, moderator = editor. */
export function pickRole(roles: readonly string[]): Role {
  if (roles.includes("admin")) return "owner";
  if (roles.includes("moderator")) return "editor";
  return null;
}

/** Signed-in user's role from user_roles. Hides UI only; the database enforces writes. */
export function useRole(): Role {
  const [uid, setUid] = useState<string | null>(null);
  useEffect(() => {
    // Local session read: lists mount one of these per row, and a network user lookup per row was refused in bulk, leaving the owner without tools.
    supabase.auth.getSession().then(({ data }) => setUid(data.session?.user.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUid(s?.user?.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const q = useQuery({
    queryKey: ["role", uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", uid!);
      return pickRole((data ?? []).map((r) => r.role));
    },
  });
  return uid ? q.data ?? null : null;
}

/** True for the owner and editors: shows review/edit tools. */
export function useIsOwner(): boolean { return useRole() !== null; }

/** True only for the owner: delete/restore, editor management. */
export function useIsOwnerOnly(): boolean { return useRole() === "owner"; }

/** Editor-saved HTML is cleaned before visitors see it, so saved markup can never run scripts. On the server it is withheld until the browser cleans it. */
async function cleanHtml(html: string): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const { default: DOMPurify } = await import("dompurify");
  return DOMPurify.sanitize(html, { FORCE_BODY: true, ADD_TAGS: ["style"], FORBID_TAGS: ["script", "iframe", "object", "embed", "form"] });
}

/** Pages the owner removed: readers may learn only that a page is removed (kind and key), never its saved text. */
async function fetchWithdrawn(kind: OverrideKind): Promise<Set<string>> {
  const { data } = await supabase.rpc("withdrawn_overrides", { _kind: kind });
  return new Set((data ?? []).map((r) => r.key));
}
const withdrawnQuery = (kind: OverrideKind) => ({ queryKey: ["withdrawn", kind], queryFn: () => fetchWithdrawn(kind), staleTime: 60_000 });
const removedStub = (kind: string, key: string): Override => ({ kind, key, status: "unreviewed", review_note: null, body: null, deleted: true, updated_at: "", reviewed_at: null });

export function useOverride(kind: OverrideKind, key: string) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: ["override", kind, key],
    queryFn: async () => {
      const [{ data }, withdrawn] = await Promise.all([
        supabase.from("content_overrides").select("*").eq("kind", kind).eq("key", key).maybeSingle(),
        qc.fetchQuery(withdrawnQuery(kind)),
      ]);
      // The owner and editors read the saved row itself; for readers a removed page has no readable row.
      const o = (data as Override | null) ?? (withdrawn.has(key) ? removedStub(kind, key) : null);
      return o?.body && o.body.trimStart().startsWith("<") ? { ...o, body: await cleanHtml(o.body) } : o;
    },
    staleTime: 60_000,
  });
}

export function useAllOverrides(kind: OverrideKind) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: ["overrides", kind],
    queryFn: async () => {
      const [{ data }, withdrawn] = await Promise.all([
        supabase.from("content_overrides").select("key,deleted,status,reviewed_at,updated_at").eq("kind", kind),
        qc.fetchQuery(withdrawnQuery(kind)),
      ]);
      const rows = (data ?? []) as Pick<Override, "key" | "deleted" | "status" | "reviewed_at" | "updated_at">[];
      const seen = new Set(rows.map((r) => r.key));
      return [...rows, ...[...withdrawn].filter((key) => !seen.has(key)).map((key) => removedStub(kind, key))];
    },
    staleTime: 60_000,
  });
}

export function useSaveOverride(kind: OverrideKind, key: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<Pick<Override, "status" | "review_note" | "body" | "deleted" | "reviewed_at">>) => {
      const { error } = await supabase.from("content_overrides").upsert({ kind, key, ...patch, updated_at: new Date().toISOString() });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["override", kind, key] }); qc.invalidateQueries({ queryKey: ["overrides", kind] }); qc.invalidateQueries({ queryKey: ["withdrawn", kind] }); },
  });
}

/** Applies an owner-edited JSON body over the packaged sheet; falls back to the original when the body is absent or invalid. */
export function applyJsonOverride<T>(original: T, o: Pick<Override, "body"> | null | undefined): T {
  if (!o?.body) return original;
  try { const v = JSON.parse(o.body); return v && typeof v === "object" ? (v as T) : original; } catch { return original; }
}
