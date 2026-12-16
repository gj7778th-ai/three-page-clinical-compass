import { RedeemCode } from "@/components/RedeemCode";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StripeEmbeddedCheckout } from "@/components/StripeEmbeddedCheckout";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { useSubscription, isActiveSub } from "@/lib/subscription";
import { REFUND_POLICY_VERSION } from "@/lib/consent";

export const Route = createFileRoute("/subscribe")({
  head: () => ({
    meta: [
      { title: "Subscribe – GP Atlas" },
      { name: "description", content: "Subscribe to GP Atlas for full access to every presentation and condition sheet." },
      { property: "og:title", content: "Subscribe – GP Atlas" },
      { property: "og:description", content: "Full access to GP Atlas presentations and conditions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Subscribe,
});

const CORE = [
  "Every patient presentation sheet (P#) in the same multi-page layout: Step 1A/1B, history, examination, investigations, management, GP domains and safety-netting",
  "Conditions by body system (C#) with all medicines by generic name, doses, and child, pregnancy and IV notes",
  "Physical examination sheets and the physical signs picture atlas",
  "Health assessments and care plan sheets (GPCCMP items)",
  "Clinical guides: prescribing safety, vaccines, contraception, hormone therapy, mental health, CBT/FPS and addiction",
  "Exam Studio: MCQ, EMQ, KFP, StAMPS, CCE, OSCE, FPS stations, timed mock exams and progress tracking",
];
const PLANS = [
  { name: "Introductory", price: 200, when: "Available now, while the atlas is being completed", tag: "Early access", extra: ["Price locked for as long as you stay subscribed", "Every new sheet and question added during development, at no extra cost", "Your corrections and suggestions shape the finished atlas"] },
  { name: "Standard", price: 500, when: "Applies once the project is complete", tag: "After completion", extra: ["The complete atlas: all presentations, conditions and procedures", "Ongoing updates as guidelines change", "Full Exam Studio question banks"] },
];

function Subscribe() {
  const [uid, setUid] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [agree, setAgree] = useState(false);
  const [err, setErr] = useState("");
  const start = async () => {
    setErr("");
    const { error } = await (supabase as any).from("policy_consents").insert({ user_id: uid, policy: "refund", version: REFUND_POLICY_VERSION });
    if (error) { setErr("Your consent could not be saved. Please try again."); return; }
    setOpen(true);
  };
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUid(data.user?.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUid(s?.user?.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const { data: sub } = useSubscription(uid);
  const active = isActiveSub(sub);
  return (
    <><PaymentTestModeBanner />
    <main className="mx-auto max-w-5xl px-4 py-10">
      <Link to="/atlas" className="text-sm underline">← GP Atlas</Link>
      <h1 className="mt-4 font-display text-4xl font-bold text-navy">Subscribe to GP Atlas</h1>
      <p className="mt-3 max-w-3xl text-lg">GP Atlas is a desktop reference built for Australian general practice. Every presentation follows the way a real consultation unfolds — is the patient well or unwell, what to ask, what to examine, what to order, how to manage, and how to safety-net — with every medicine listed by generic name and grounded in RACGP, Therapeutic Guidelines and Australian guidance. Alongside the clinical sheets, Exam Studio prepares you for the RACGP and ACRRM fellowship exams with realistic, tricky questions and timed stations. Join now at the introductory price and grow with the atlas as it is completed.</p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {PLANS.map((p, i) => (
          <section key={p.name} className={`rounded-xl border-2 bg-card p-6 ${i === 0 ? "border-primary" : ""}`}>
            <span className={`rounded px-2 py-0.5 text-xs font-semibold ${i === 0 ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>{p.tag}</span>
            <h2 className="mt-3 text-2xl font-bold">{p.name}</h2>
            <p className="mt-1"><span className="text-4xl font-bold">${p.price}</span> <span className="text-muted-foreground">AUD / year</span></p>
            <p className="mt-1 text-sm text-muted-foreground">{p.when}</p>
            <ul className="ticks mt-4 text-sm">{p.extra.map((x) => <li key={x}><span>{x}</span></li>)}</ul>
            {i === 0 ? (active ? <p className="mt-5 rounded-md bg-secondary px-4 py-2 text-center font-semibold">✔ You are subscribed</p> : uid ? <div className="mt-5"><label className="flex items-start gap-2 text-left text-sm"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 size-4 shrink-0" /><span>I have read and accept the <Link to="/refund-policy" className="underline">refund policy</Link> (refunds within 7 days only, less a 5% fee; no refund after 7 days).</span></label><button disabled={!agree} onClick={start} className="mt-3 w-full rounded-md bg-destructive px-4 py-2 font-semibold text-destructive-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">Subscribe – pay by card</button>{err && <p role="alert" className="mt-2 text-sm text-red-700">{err}</p>}<RedeemCode /></div> : <Link to="/account" className="mt-5 block w-full rounded-md bg-destructive px-4 py-2 text-center font-semibold text-destructive-foreground hover:opacity-90">Create account to subscribe</Link>) : <button disabled className="mt-5 w-full cursor-not-allowed rounded-md bg-destructive px-4 py-2 font-semibold text-destructive-foreground opacity-60">Available after completion</button>}
          </section>
        ))}
      </div>

      <section className="mt-8 rounded-xl border bg-card p-6">
        <h2 className="text-xl font-bold">Included in both plans</h2>
        <ul className="ticks mt-3 grid gap-1 text-sm sm:grid-cols-2">{CORE.map((x) => <li key={x}><span>{x}</span></li>)}</ul>
      </section>
      {open && uid && !active && <section aria-label="Card payment" className="mt-8 rounded-xl border bg-card p-4"><StripeEmbeddedCheckout priceId="introductory_yearly" returnUrl={`${typeof window !== "undefined" ? window.location.origin : ""}/account?checkout=done&session_id={CHECKOUT_SESSION_ID}`} /></section>}
      <section className="mt-8 rounded-xl border bg-card p-6">
        <h2 className="text-xl font-bold">How to subscribe</h2>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm"><li>Create your free account.</li><li>Choose a plan and pay by credit or debit card.</li><li>Your access starts straight away.</li></ol>
        <p className="mt-3 text-sm">Your subscription starts as soon as you pay and your invoice is emailed straight away. Refunds are available within the first 7 days only, less a 5% administrative fee; no refunds after that. See the <Link to="/refund-policy" className="underline">refund policy</Link>, <Link to="/terms" className="underline">terms of use</Link> and <Link to="/privacy" className="underline">privacy policy</Link>.</p>
      </section>
      <p className="mt-6 text-xs text-muted-foreground">Prices in Australian dollars. GP Atlas is an educational reference and does not replace clinical judgement. See the <Link to="/foreword" className="underline">foreword</Link> for clinical and copyright notices.</p>
    </main></>
  );
}
