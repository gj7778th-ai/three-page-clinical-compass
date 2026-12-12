import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms of use – GP Atlas" }, { name: "description", content: "Terms for using GP Atlas and its subscriber content." }, { property: "og:title", content: "Terms of use – GP Atlas" }, { property: "og:description", content: "Terms for using GP Atlas." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Terms,
});

function Terms() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/atlas" className="text-sm underline">← Home</Link>
      <h1 className="mt-4 font-display text-4xl font-bold text-navy">Terms of use</h1>
      <div className="mt-6 space-y-4 text-base">
        <p>By using GP Atlas you agree to these terms. GP Atlas is published by Vita Clinical Education.</p>
        <h2 className="font-display text-2xl font-bold">Educational use only</h2>
        <p>GP Atlas is an educational reference for health professionals. It does not replace clinical judgement, current guidelines, product information or local protocols. Check doses, thresholds and recommendations against current sources before using them in care.</p>
        <p>Procedure guides are for education. Performing a procedure requires accredited training or expert supervision, and you should act only within your competence and authorised scope.</p>
        <h2 className="font-display text-2xl font-bold">Exam practice</h2>
        <p>Practice cases are drafted in the light of medical college and council curricula and guidance (including AMC, GMC, RACGP and ACRRM), but they are independent materials and may differ from real examinations in format, pattern, timing and conduct.</p>
        <h2 className="font-display text-2xl font-bold">Your account and subscription</h2>
        <p>Keep your sign-in details private; an account is for one person. Subscriptions renew until cancelled. Refunds follow our <Link to="/refund-policy" className="underline">refund policy</Link>.</p>
        <h2 className="font-display text-2xl font-bold">Copyright</h2>
        <p>All content is © Vita Clinical Education unless stated otherwise. You may read it for your own learning. You may not copy, scrape, resell or republish it.</p>
        <h2 className="font-display text-2xl font-bold">Liability</h2>
        <p>To the extent the law allows, Vita Clinical Education is not liable for loss arising from use of the content. Nothing in these terms limits your rights under the Australian Consumer Law.</p>
        <h2 className="font-display text-2xl font-bold">Changes</h2>
        <p>We may update these terms; the current version is always on this page. See also our <Link to="/privacy" className="underline">privacy policy</Link>.</p>
      </div>
      <p className="mt-8 text-xs text-muted-foreground">© 2026 Vita Clinical Education. All rights reserved.</p>
    </main>
  );
}
