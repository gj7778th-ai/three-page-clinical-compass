import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSubscription, isActiveSub } from "@/lib/subscription";
import { useRole } from "@/lib/owner";

/** Exam Studio is for subscribers, the owner and editors; only the practice mock exam is open to everyone. UX gate only. */
export function useExamAccess(): { ready: boolean; allowed: boolean } {
  const [uid, setUid] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUid(data.user?.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUid(s?.user?.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const role = useRole();
  const sub = useSubscription(uid ?? null);
  if (uid === undefined) return { ready: false, allowed: false };
  if (!uid) return { ready: true, allowed: false };
  if (role) return { ready: true, allowed: true };
  if (sub.isLoading) return { ready: false, allowed: false };
  return { ready: true, allowed: isActiveSub(sub.data) };
}
