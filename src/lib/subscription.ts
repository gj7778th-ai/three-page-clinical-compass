import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getStripeEnvironment } from "@/lib/stripe";

export type SubRow = { status: string; price_id: string; current_period_end: string | null; cancel_at_period_end: boolean | null };

/** Active = active/trialing/past_due with future or open end, or canceled with time left. UX only; the database decides access. */
export function isActiveSub(s: SubRow | null | undefined, now = Date.now()): boolean {
  if (!s) return false;
  const end = s.current_period_end ? Date.parse(s.current_period_end) : null;
  if (["active", "trialing", "past_due"].includes(s.status)) return end === null || end > now;
  if (s.status === "canceled") return end !== null && end > now;
  return false;
}

export function useSubscription(userId: string | null) {
  return useQuery({
    queryKey: ["subscription", userId],
    enabled: !!userId,
    queryFn: async () => {
      let env: string; try { env = getStripeEnvironment(); } catch { return null; }
      const { data } = await supabase.from("subscriptions").select("status,price_id,current_period_end,cancel_at_period_end").eq("user_id", userId!).eq("environment", env).order("created_at", { ascending: false }).limit(1).maybeSingle();
      return (data as SubRow | null) ?? null;
    },
    // Just back from checkout: the payment confirmation can land a few seconds later, so re-check briefly.
    refetchInterval: (q) => {
      if (typeof window === "undefined" || !window.location.search.includes("checkout=done")) return false;
      if (isActiveSub(q.state.data as SubRow | null) || q.state.dataUpdateCount > 30) return false;
      return 2000;
    },
  });
}
