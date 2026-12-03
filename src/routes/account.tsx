import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { useIsOwner } from "@/lib/owner";
import { useSubscription, isActiveSub } from "@/lib/subscription";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "My account – GP Atlas" }, { name: "description", content: "Create a GP Atlas account or sign in to subscribe." }, { name: "robots", content: "noindex" }] }),
  component: Account,
});

function Account() {
  const owner = useIsOwner();
  const [email, setEmail] = useState<string | null>(null);
  const [uid, setUid] = useState<string | null>(null);
  const { data: sub } = useSubscription(uid);
  const active = isActiveSub(sub);
  const [mode, setMode] = useState<"signup" | "signin" | "forgot">("signup");
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { setEmail(data.user?.email ?? null); setUid(data.user?.id ?? null); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => { setEmail(s?.user?.email ?? null); setUid(s?.user?.id ?? null); });
    return () => data.subscription.unsubscribe();
  }, []);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMsg(null);
    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email: form.email, password: form.password, options: { emailRedirectTo: window.location.origin + "/account" } });
      setMsg(error ? error.message : "Check your email and click the link to confirm your account.");
    } else if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password });
      if (error) setMsg("Email or password is not right.");
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(form.email, { redirectTo: window.location.origin + "/reset-password" });
      setMsg(error ? error.message : "If that email has an account, a reset link is on its way.");
    }
    setBusy(false);
  };
  const social = async (p: "google" | "lovable") => {
    const r = await lovable.auth.signInWithOAuth(p, { redirect_uri: window.location.origin + "/account" });
    if (r.error) setMsg("Sign-in did not complete. Please try again.");
  };
  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <Link to="/" className="text-sm underline">← GP Atlas</Link>
      {email ? (
        <section className="mt-6 space-y-4">
          <h1 className="font-display text-3xl font-bold">My account</h1>
          <p>Signed in as <b>{email}</b>.</p>
          <div className="rounded-lg border bg-card p-4"><p className="font-semibold">Subscription</p>{active ? <p className="text-sm">✔ Introductory plan active{sub?.current_period_end ? ` until ${new Date(sub.current_period_end).toLocaleDateString("en-AU")}` : ""}.</p> : <><p className="text-sm text-muted-foreground">No active subscription yet. If you have just paid, it can take a minute to show.</p>
            <Link to="/subscribe" className="mt-3 inline-block rounded-md bg-destructive px-4 py-2 font-semibold text-destructive-foreground">Choose a plan</Link></>}
            <p className="mt-2 text-xs"><Link to="/refund-policy" className="underline">Refund policy</Link> – 10% administrative fee.</p></div>
          {owner && <Link to="/owner" className="block rounded-md bg-navy px-4 py-2 text-center font-semibold text-primary-foreground">Open owner dashboard</Link>}
          <Button variant="outline" onClick={() => supabase.auth.signOut()}>Sign out</Button>
        </section>
      ) : (
        <section className="mt-6 space-y-4">
          <h1 className="font-display text-3xl font-bold">{mode === "signup" ? "Create your account" : mode === "signin" ? "Sign in" : "Reset password"}</h1>
          <div className="grid gap-2">
            <Button type="button" variant="outline" onClick={() => social("google")}>Continue with Google</Button>
            <Button type="button" variant="outline" onClick={() => social("lovable")}><LovableMark />Continue with Lovable</Button>
          </div>
          <p className="text-center text-xs text-muted-foreground">or with email</p>
          <form onSubmit={submit} className="space-y-3">
            <div><label htmlFor="acc-email" className="text-sm font-medium">Email</label><Input id="acc-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            {mode !== "forgot" && <div><label htmlFor="acc-pw" className="text-sm font-medium">Password</label><Input id="acc-pw" type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>}
            <Button type="submit" className="w-full" disabled={busy}>{mode === "signup" ? "Create account" : mode === "signin" ? "Sign in" : "Send reset link"}</Button>
          </form>
          {msg && <p role="status" className="text-sm">{msg}</p>}
          <div className="flex flex-wrap gap-3 text-sm">
            {mode !== "signup" && <button className="underline" onClick={() => setMode("signup")}>Create an account</button>}
            {mode !== "signin" && <button className="underline" onClick={() => setMode("signin")}>I already have an account</button>}
            {mode === "signin" && <button className="underline" onClick={() => setMode("forgot")}>Forgot password?</button>}
          </div>
        </section>
      )}
    </main>
  );
}
