import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StripeEmbeddedCheckout } from "@/components/StripeEmbeddedCheckout";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { useCourseSubscription, isActiveSub } from "@/lib/subscription";
import { REFUND_POLICY_VERSION } from "@/lib/consent";
import { courseBySlug } from "@/lib/courses";
import { useHubProjects } from "@/lib/hubProjects";

export const Route = createFileRoute("/subscribe/$course")({
  loader: ({ params }) => { const c = courseBySlug(params.course); if (!c) throw notFound(); return c; },
  head: ({ loaderData }) => ({ meta: [{ title: loaderData ? `Subscribe – ${loaderData.title}` : "Subscribe – Vita Clinical Education" }, { name: "description", content: loaderData ? `Yearly subscription to the ${loaderData.title} from Vita Clinical Education.` : "Course subscription." }] }),
  errorComponent: () => <main className="p-8">This page could not load.</main>,
  notFoundComponent: () => <main className="p-8">Course not found. <Link to="/" className="underline">Home</Link></main>,
  component: CourseSubscribe,
});

function CourseSubscribe() {
  const c = Route.useLoaderData();
  const [uid, setUid] = useState<string | null>(null);
  const [agree, setAgree] = useState(false);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUid(data.user?.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUid(s?.user?.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const { data: sub } = useCourseSubscription(uid, c.priceId);
  const active = isActiveSub(sub);
  const { data: hub } = useHubProjects();
  const card = (hub ?? []).find((p) => p.title === c.title);
  const closed = !card || card.coming_soon;
  const start = async () => {
    setErr("");
    const { error } = await (supabase as any).from("policy_consents").insert({ user_id: uid, policy: "refund", version: REFUND_POLICY_VERSION });
    if (error) { setErr("Your consent could not be saved. Please try again."); return; }
    setOpen(true);
  };
  return <><PaymentTestModeBanner />
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/" className="text-sm underline">← Vita Clinical Education</Link>
      <h1 className="mt-4 font-display text-4xl font-bold text-navy">{c.title}</h1>
      {card?.description && <p className="mt-3 text-lg">{card.description}</p>}
      <p className="mt-4"><span className="text-4xl font-bold">${c.priceAud}</span> <span className="text-muted-foreground">AUD / year, renews yearly until cancelled</span></p>
      <p className="mt-2 text-sm text-muted-foreground">This subscription opens this course only; it does not include GP Atlas.</p>
      <section className="mt-6 rounded-xl border bg-card p-6">
        {active ? <div><p className="font-semibold">✔ You are subscribed.</p>{card?.url && <a href={card.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">Open course</a>}</div>
          : closed ? <p className="font-semibold">Subscriptions open soon.</p>
          : !uid ? <Link to="/account" className="inline-block rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">Sign in to subscribe</Link>
          : <div><label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 size-4 shrink-0" /><span>I have read and accept the <Link to="/refund-policy" className="underline">refund policy</Link> (refunds within 7 days only, less a 5% fee; no refund after 7 days).</span></label>
            <button disabled={!agree} onClick={start} className="mt-3 w-full rounded-md bg-destructive px-4 py-2 font-semibold text-destructive-foreground disabled:opacity-40">Subscribe – pay by card</button>{err && <p role="alert" className="mt-2 text-sm text-red-700">{err}</p>}</div>}
      </section>
      <p className="mt-4 text-sm">Questions about this course? Email <a href="mailto:contact@vitaclined.com" className="font-semibold underline">contact@vitaclined.com</a>.</p>
      {open && uid && !active && !closed && <section aria-label="Card payment" className="mt-6 rounded-xl border bg-card p-4"><StripeEmbeddedCheckout priceId={c.priceId} returnUrl={`${window.location.origin}/subscribe/${c.slug}?checkout=done`} /></section>}
    </main></>;
}
