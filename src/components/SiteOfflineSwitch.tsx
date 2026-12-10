import { useState } from "react";
import { useSiteStatus, useSetSiteStatus } from "@/lib/siteStatus";

/** Owner-only: take the app offline for readers (owner/editors keep access). */
export function SiteOfflineSwitch() {
  const { data } = useSiteStatus();
  const set = useSetSiteStatus();
  const [msg, setMsg] = useState<string | null>(null);
  const offline = !!data?.offline;
  const text = msg ?? data?.message ?? "";
  return (
    <section className="mt-8 rounded-xl border-2 border-destructive/40 bg-card p-5">
      <h2 className="text-xl font-bold">App status: {offline ? "🔴 Offline for readers" : "🟢 Online"}</h2>
      <p className="mt-1 text-sm text-muted-foreground">When offline, readers and subscribers see a maintenance page. You and your editors can still open everything.</p>
      <label className="mt-3 block text-sm font-semibold" htmlFor="offline-msg">Message for readers (optional)</label>
      <input id="offline-msg" value={text} onChange={(e) => setMsg(e.target.value)} placeholder="We are updating GP Atlas and will be back shortly." className="mt-1 w-full rounded-md border px-3 py-2 text-sm" />
      <button type="button" disabled={set.isPending} onClick={() => set.mutate({ offline: !offline, message: text })} className={`mt-3 rounded-md px-4 py-2 font-semibold text-primary-foreground ${offline ? "bg-primary" : "bg-destructive"} disabled:opacity-50`}>
        {offline ? "Bring app back online" : "Take app offline"}
      </button>
      {set.error && <p role="alert" className="mt-2 text-sm text-red-700">The change could not be saved. Please try again.</p>}
    </section>
  );
}
