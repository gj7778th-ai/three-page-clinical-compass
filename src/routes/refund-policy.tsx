import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({ meta: [{ title: "Refund policy – GP Atlas" }, { name: "description", content: "GP Atlas subscription refund policy." }, { property: "og:title", content: "Refund policy – GP Atlas" }, { property: "og:description", content: "How refunds work for GP Atlas subscriptions." }] }),
  component: Refund,
});

function Refund() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/subscribe" className="text-sm underline">← Subscribe</Link>
      <h1 className="mt-4 font-display text-4xl font-bold text-navy">Refund policy</h1>
      <div className="mt-6 space-y-4 text-base">
        <p>You may cancel your GP Atlas subscription and ask for a refund at any time.</p>
        <p><b>Administrative fee:</b> every refund has a 10% administrative fee deducted from the amount paid. For example, on a $200 subscription the refund is $180.</p>
        <p><b>How to ask:</b> sign in to <Link to="/account" className="underline">My account</Link> and contact us through the feedback form, giving the email address you subscribed with.</p>
        <p><b>Timing:</b> approved refunds go back to the card you paid with. Your bank may take 5–10 business days to show it.</p>
        <p><b>Access:</b> when a refund is processed, access to subscriber content ends.</p>
        <p>Nothing in this policy limits your rights under the Australian Consumer Law.</p>
      </div>
      <p className="mt-8 text-xs text-muted-foreground">© 2026 Vita Clinical Education. All rights reserved.</p>
    </main>
  );
}
