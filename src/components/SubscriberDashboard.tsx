import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { createPortalSession, getPaymentHistory } from "@/lib/payments.functions";
import { getStripeEnvironment } from "@/lib/stripe";
import { isActiveSub, FREE_ACCESS, type SubRow } from "@/lib/subscription";
import { RedeemCode } from "@/components/RedeemCode";
import { supabase } from "@/integrations/supabase/client";

const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" }) : "—");

/** Subscriber view: status, payment history, and a Stripe billing page link to renew or cancel. */
export function SubscriberDashboard({ sub }: { sub: SubRow | null | undefined }) {
  const active = isActiveSub(sub);
  const portal = useServerFn(createPortalSession);
  const history = useServerFn(getPaymentHistory);
  const [err, setErr] = useState<string | null>(null);
  const inv = useQuery({ queryKey: ["invoices", !!sub], enabled: !!sub && sub.price_id !== FREE_ACCESS, queryFn: async () => { const r = await history({ data: { environment: getStripeEnvironment() } }); if ("error" in r) throw new Error(r.error); return r.invoices; } });
  const consent = useQuery({ queryKey: ["refund-consent"], queryFn: async () => { const { data } = await (supabase as any).from("policy_consents").select("accepted_at").eq("policy", "refund").order("accepted_at", { ascending: false }).limit(1); return (data?.[0]?.accepted_at as string | undefined) ?? null; } });
  const open = useMutation({
    mutationFn: async () => { const r = await portal({ data: { returnUrl: window.location.href, environment: getStripeEnvironment() } }); if ("error" in r) throw new Error(r.error); window.open(r.url, "_blank"); },
    onError: (e: Error) => setErr(e.message),
  });
  const free = sub?.price_id === FREE_ACCESS;
  const status = free ? "Free access" : !sub ? "No subscription" : !active ? "Expired" : sub.status === "past_due" ? "Payment overdue" : sub.cancel_at_period_end ? "Cancelled – access until end of period" : "Active";
  return (
    <section aria-label="Subscription" className="rounded-lg border bg-card p-4">
      <h2 className="font-display text-xl font-bold">My subscription</h2>
      <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
        <dt className="font-semibold">Status</dt><dd data-testid="sub-status">{status}</dd>
        {sub && <><dt className="font-semibold">Plan</dt><dd>{free ? "Free access code" : "Introductory – yearly"}</dd>
          <dt className="font-semibold">{free || sub.cancel_at_period_end || !active ? "Access ends" : "Renews"}</dt><dd>{fmt(sub.current_period_end)}</dd></>}
      </dl>
      {sub?.status === "past_due" && <p className="mt-2 rounded bg-red-50 p-2 text-sm text-red-900">Your last payment did not go through. Update your card to keep access.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {free ? null : sub ? <button onClick={() => open.mutate()} disabled={open.isPending} className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">{sub.cancel_at_period_end || !active ? "Renew subscription" : "Manage, renew or cancel"}</button>
          : <Link to="/subscribe" className="rounded-md bg-destructive px-4 py-2 font-semibold text-destructive-foreground">Choose a plan</Link>}
      </div>
      {sub && !free && <p className="mt-1 text-xs text-muted-foreground">Opens the secure billing page in a new tab to renew, cancel or change your card.</p>}
      {err && <p className="mt-2 text-sm text-red-700">{err}</p>}
      {!active && <RedeemCode />}
      {sub && !free && <><h3 className="mt-4 font-semibold">Payment history</h3>
        {inv.isPending && <p className="text-sm text-muted-foreground">Loading…</p>}
        {inv.error && <p className="text-sm text-red-700">Payment history could not load.</p>}
        {inv.data && !inv.data.length && <p className="text-sm text-muted-foreground">No payments yet.</p>}
        <ul className="mt-1 space-y-1 text-sm">{inv.data?.map((i) => (
          <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-b py-1">
            <span className="min-w-0">{fmt(i.created)} · {i.currency.toUpperCase()} {i.amount.toFixed(2)} · {i.status}</span>
            {i.url && <a href={i.url} target="_blank" rel="noreferrer" className="shrink-0 underline">Receipt</a>}
          </li>))}</ul></>}
      <p className="mt-3 text-xs"><Link to="/refund-policy" className="underline">Refund policy</Link> – refunds within 7 days only, less a 5% administrative fee.{consent.data && <> Refund policy accepted on {fmt(consent.data)}.</>}</p>
    </section>
  );
}
