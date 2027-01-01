// Owner-only review log for presentation sheets (table presentation_review_log, admin-only RLS).
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type ReviewEntry = { id: string; presentation_number: string; reviewed_on: string; changes: string; follow_up: string; follow_up_due: string | null };
export type ReviewInput = Omit<ReviewEntry, "id" | "presentation_number"> & { id?: string };

/** Follow-up is "due" when its date is on or before today + days. */
export function isFollowUpDue(due: string | null, now = new Date(), days = 30): boolean {
  if (!due) return false;
  const limit = new Date(now); limit.setDate(limit.getDate() + days);
  return new Date(due + "T00:00:00") <= limit;
}

export function useReviewLog(num: string, enabled: boolean) {
  return useQuery({
    queryKey: ["review-log", num], enabled,
    queryFn: async () => {
      const { data, error } = await supabase.from("presentation_review_log").select("id,presentation_number,reviewed_on,changes,follow_up,follow_up_due").eq("presentation_number", num).order("reviewed_on", { ascending: false }).order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as ReviewEntry[];
    },
  });
}

export function useFollowUps(enabled: boolean) {
  return useQuery({
    queryKey: ["review-followups"], enabled,
    queryFn: async () => {
      const { data, error } = await supabase.from("presentation_review_log").select("id,presentation_number,reviewed_on,changes,follow_up,follow_up_due").not("follow_up_due", "is", null).order("follow_up_due");
      if (error) throw new Error(error.message);
      return ((data ?? []) as ReviewEntry[]).filter((e) => isFollowUpDue(e.follow_up_due));
    },
  });
}

export function useSaveReview(num: string) {
  const qc = useQueryClient();
  const done = () => ["review-log", "review-followups", "override", "overrides"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const save = useMutation({
    mutationFn: async ({ entry, markReviewed }: { entry: ReviewInput; markReviewed: boolean }) => {
      const row = { presentation_number: num, reviewed_on: entry.reviewed_on, changes: entry.changes, follow_up: entry.follow_up, follow_up_due: entry.follow_up_due || null, updated_at: new Date().toISOString() };
      const { error } = entry.id ? await supabase.from("presentation_review_log").update(row).eq("id", entry.id) : await supabase.from("presentation_review_log").insert(row);
      if (error) throw new Error(error.message);
      if (markReviewed) {
        const r = await supabase.from("content_overrides").upsert({ kind: "presentation", key: num, status: "reviewed", reviewed_at: new Date(Math.min(new Date(entry.reviewed_on + "T12:00:00").getTime(), Date.now())).toISOString(), updated_at: new Date().toISOString() });
        if (r.error) throw new Error(r.error.message);
      }
    },
    onSuccess: done,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("presentation_review_log").delete().eq("id", id); if (error) throw new Error(error.message); },
    onSuccess: done,
  });
  return { save, remove };
}
