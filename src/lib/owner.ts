import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type OverrideKind = "presentation" | "condition" | "reference" | "guide" | "pathway" | "gp-aid" | "exam" | "history";
export type Override = { kind: string; key: string; status: string; review_note: string | null; body: string | null; deleted: boolean; updated_at: string; reviewed_at?: string | null };

/** True only when the signed-in user holds the admin (owner) role in user_roles. Hides UI; the database enforces writes. */
export function useIsOwner(): boolean {
  const [uid, setUid] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUid(data.user?.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUid(s?.user?.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const q = useQuery({
    queryKey: ["is-owner", uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", uid!).eq("role", "admin").maybeSingle();
      return !!data;
    },
  });
  return !!uid && !!q.data;
}

export function useOverride(kind: OverrideKind, key: string) {
  return useQuery({
    queryKey: ["override", kind, key],
    queryFn: async () => {
      const { data } = await supabase.from("content_overrides").select("*").eq("kind", kind).eq("key", key).maybeSingle();
      return (data as Override | null) ?? null;
    },
    staleTime: 60_000,
  });
}

export function useAllOverrides(kind: OverrideKind) {
  return useQuery({
    queryKey: ["overrides", kind],
    queryFn: async () => {
      const { data } = await supabase.from("content_overrides").select("key,deleted,status,reviewed_at,updated_at").eq("kind", kind);
      return (data ?? []) as Pick<Override, "key" | "deleted" | "status" | "reviewed_at" | "updated_at">[];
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
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["override", kind, key] }); qc.invalidateQueries({ queryKey: ["overrides", kind] }); },
  });
}

/** Applies an owner-edited JSON body over the packaged sheet; falls back to the original when the body is absent or invalid. */
export function applyJsonOverride<T>(original: T, o: Pick<Override, "body"> | null | undefined): T {
  if (!o?.body) return original;
  try { const v = JSON.parse(o.body); return v && typeof v === "object" ? (v as T) : original; } catch { return original; }
}
