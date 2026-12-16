import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSubscription, isActiveSub } from "@/lib/subscription";
import { useQuery } from "@tanstack/react-query";
import { pickRole } from "@/lib/owner";

/** Exam Studio is for subscribers, the owner and editors; only the practice mock exam is open to everyone. UX gate only. */
export function useExamAccess(): { ready: boolean; allowed: boolean } {
  const [uid, setUid] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUid(data.user?.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUid(s?.user?.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const roleQ = useQuery({
    queryKey: ["role", uid ?? null],
    enabled: !!uid,
    queryFn: async () => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", uid!);
      return pickRole((data ?? []).map((r) => r.role));
    },
  });
  const sub = useSubscription(uid ?? null);
  if (uid === undefined) return { ready: false, allowed: false };
  if (!uid) return { ready: true, allowed: false };
  if (roleQ.isLoading) return { ready: false, allowed: false };
  if (roleQ.data) return { ready: true, allowed: true };
  if (sub.isLoading) return { ready: false, allowed: false };
  return { ready: true, allowed: isActiveSub(sub.data) };
}
