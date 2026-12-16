import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type SiteStatus = { offline: boolean; message: string };
/** Readers see the offline page; owner/editors and the sign-in pages always stay open. */
export function showOffline(status: SiteStatus | null | undefined, isStaff: boolean, path: string): boolean {
  if (!status?.offline || isStaff) return false;
  return !/^\/(owner|account)(\/|$)/.test(path);
}
export function useSiteStatus() {
  return useQuery({ queryKey: ["site-status"], staleTime: 60_000, queryFn: async (): Promise<SiteStatus> => {
    const { data } = await supabase.from("site_status").select("offline,message").eq("id", "site").maybeSingle();
    return { offline: !!data?.offline, message: data?.message ?? "" };
  } });
}
export function useSetSiteStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (s: SiteStatus) => { const { error } = await supabase.from("site_status").update({ ...s, updated_at: new Date().toISOString() }).eq("id", "site"); if (error) throw error; },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["site-status"] }),
  });
}
