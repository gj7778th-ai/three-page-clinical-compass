import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getStripeEnvironment } from "@/lib/stripe";
import { COURSE_PRICE_IDS } from "@/lib/courses";

export type SubRow = { status: string; price_id: string; current_period_end: string | null; cancel_at_period_end: boolean | null };

/** Active = active/trialing/past_due with future or open end, or canceled with time left. UX only; the database decides access. */
export function isActiveSub(s: SubRow | null | undefined, now = Date.now()): boolean {
  if (!s) return false;
  const end = s.current_period_end ? Date.parse(s.current_period_end) : null;
  if (["active", "trialing", "past_due"].includes(s.status)) return end === null || end > now;
  if (s.status === "canceled") return end !== null && end > now;
  return false;
}

export const FREE_ACCESS = "free_access";

/** Paid subscription wins when active; otherwise a free-access grant (owner code) counts as an active plan until it ends. */
export function pickAccess(paid: SubRow | null, freeEndsAt: string | null, now = Date.now()): SubRow | null {
  if (isActiveSub(paid, now)) return paid;
  if (freeEndsAt && Date.parse(freeEndsAt) > now) return { status: "active", price_id: FREE_ACCESS, current_period_end: freeEndsAt, cancel_at_period_end: false };
  return paid;
}

export function useSubscription(userId: string | null) {
  return useQuery({
    queryKey: ["subscription", userId],
    enabled: !!userId,
    queryFn: async () => {
      let env: string; try { env = getStripeEnvironment(); } catch { return null; }
      const { data } = await supabase.from("subscriptions").select("status,price_id,current_period_end,cancel_at_period_end").eq("user_id", userId!).eq("environment", env).not("price_id", "in", `(${COURSE_PRICE_IDS.join(",")})`).order("created_at", { ascending: false }).limit(1).maybeSingle();
      const paid = (data as SubRow | null) ?? null;
      if (isActiveSub(paid)) return paid;
      const { data: free } = await (supabase as any).from("free_access").select("ends_at").eq("user_id", userId!).order("ends_at", { ascending: false }).limit(1).maybeSingle();
      return pickAccess(paid, free?.ends_at ?? null);
    },
    // Just back from checkout: the payment confirmation can land a few seconds later, so re-check briefly.
    refetchInterval: (q) => {
      if (typeof window === "undefined" || !window.location.search.includes("checkout=done")) return false;
      if (isActiveSub(q.state.data as SubRow | null) || q.state.dataUpdateCount > 30) return false;
      return 2000;
    },
  });
}

/** One course's subscription for the signed-in user (never unlocks GP Atlas). */
export function useCourseSubscription(userId: string | null, priceId: string) {
  return useQuery({
    queryKey: ["course-subscription", userId, priceId],
    enabled: !!userId && !!priceId,
    queryFn: async () => {
      let env: string; try { env = getStripeEnvironment(); } catch { return null; }
      const { data } = await supabase.from("subscriptions").select("status,price_id,current_period_end,cancel_at_period_end").eq("user_id", userId!).eq("environment", env).eq("price_id", priceId).order("created_at", { ascending: false }).limit(1).maybeSingle();
      return (data as SubRow | null) ?? null;
    },
    refetchInterval: (q) => {
      if (typeof window === "undefined" || !window.location.search.includes("checkout=done")) return false;
      if (isActiveSub(q.state.data as SubRow | null) || q.state.dataUpdateCount > 30) return false;
      return 2000;
    },
  });
}
