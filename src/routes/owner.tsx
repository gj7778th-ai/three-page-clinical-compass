import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { useRole } from "@/lib/owner";
import { EditorsPanel } from "@/components/EditorsPanel";
import { PictureRequestsList } from "@/components/PictureEditor";
import { ReviewStatus } from "@/components/ReviewStatus";
import { SiteOfflineSwitch } from "@/components/SiteOfflineSwitch";
import { AccessCodes } from "@/components/AccessCodes";
import { HubProjects } from "@/components/HubProjects";
import { BulkPictureUploader } from "@/components/BulkPictureUploader";
import { PlateLinkReview } from "@/components/PlateLinkReview";

export const Route = createFileRoute("/owner")({
  head: () => ({ meta: [{ title: "Owner sign-in – GP Atlas" }, { name: "robots", content: "noindex" }] }),
  component: OwnerPage,
});

function OwnerPage() {
  const role = useRole();
  const owner = role !== null;
  const [email, setEmail] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setEmail(s?.user?.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const signIn = async () => {
    const r = await lovable.auth.signInWithOAuth("lovable", { redirect_uri: window.location.origin + "/owner" });
    if (r.error) setErr("Sign-in did not complete. Please try again.");
  };
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="mb-4 font-display text-3xl font-bold">{role === "owner" ? "Owner dashboard" : role === "editor" ? "Editor dashboard" : "Owner & editor sign-in"}</h1>
      {!email && <><p className="mb-4">Sign in with your Lovable account to review, edit, save or delete pages.</p>
        <Button type="button" variant="outline" onClick={signIn}><LovableMark />Continue with Lovable</Button></>}
      {email && <><p className="mb-2">Signed in as <b>{email}</b>.</p>
        <p className="mb-4">{role === "owner" ? "✔ Owner tools are switched on — open any sheet to see the Review / Edit / Delete bar." : role === "editor" ? "✔ Editor tools are switched on — open any sheet to review, edit and save." : "This account does not have owner or editor access."}</p>
        <div className="flex gap-2"><Link to="/book" className="rounded-md bg-primary px-4 py-2 text-primary-foreground">Go to the Book</Link>
        <Button variant="outline" onClick={() => supabase.auth.signOut()}>Sign out</Button></div></>}
      {role === "owner" && <SiteOfflineSwitch />}
      {role === "owner" && <AccessCodes />}
      {role === "owner" && <HubProjects />}
      {err && <p className="mt-3 text-red-700">{err}</p>}
      {owner && (
        <section aria-label="Owner dashboard" className="mt-8">
          <h2 className="mb-3 font-display text-2xl font-bold">Owner dashboard</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {([["/book", "📖 The Book – open any sheet to review, edit, save or delete"], ["/review", "📥 Review queue – approve recovered drafts"], ["/reference-updates", "🔄 Reference updates – yearly source check"], ["/atlas-dashboard", "📊 Sheet coverage – written and missing sheets"], ["/procedures", "🩺 Procedures atlas"], ["/exam-studio", "🎓 Exam Studio"], ["/exam-review", "🔎 Questions needing review – flagged MCQs, EMQs, KFPs"]] as const).map(([to, label]) => (
              <Link key={to} to={to} className="rounded-lg border bg-card p-4 font-semibold hover:border-primary hover:bg-secondary">{label}</Link>
            ))}
          </div>
          {role === "owner" && <div className="mt-4 rounded-lg border bg-card p-4"><h3 className="font-bold">📚 Source-book verification</h3><p className="mt-1 text-sm text-muted-foreground">Open the relevant chapter or procedure, select Verify with book in Owner tools, upload a reference, inspect cited findings and apply only your approved changes.</p><Link to="/book" className="mt-3 inline-block font-semibold text-primary underline">Choose a chapter</Link></div>}
          <section aria-label="December 2026 compiled GP Atlas book" className="mt-4 rounded-lg border bg-card p-4">
            <h3 className="font-bold">Compiled GP Atlas book · December 2026</h3>
            <p className="mt-1 text-sm text-muted-foreground">The complete indexed clinical reference: 16 content volumes, 2,388 presentations in both editions, 66 examination modules in both editions, 255 emergency pathways, and illustrated clinical signs. Source-preserving review edition.</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <a href="https://github.com/gj7778th-ai/three-page-clinical-compass/tree/main/docs/gp-atlas-book-2026-12" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">Book archive and reconstruction instructions</a>
              <a href="https://github.com/gj7778th-ai/three-page-clinical-compass/blob/main/docs/gp-atlas-book-2026-12/GP_Atlas_Master_Contents_and_Index.pdf" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">Master contents and index</a>
            </div>
          </section>
          <div className="mt-6"><ReviewStatus /></div>
          <Link to="/picture-library" className="mt-4 block rounded border bg-card p-3 font-bold text-primary">🖼 Add pictures to chapter slots</Link>
          <PictureRequestsList />
          <BulkPictureUploader />
          <PlateLinkReview />
          {role === "owner" && <EditorsPanel />}
        </section>
      )}
    </main>
  );
}
