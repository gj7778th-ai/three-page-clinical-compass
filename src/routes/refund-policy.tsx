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
        <p>Your subscription becomes active as soon as your account is created and payment is made, and your invoice is emailed to you straight away.</p>
        <p><b>Within 7 days:</b> you may cancel and ask for a refund within the first 7 days after payment. A 5% administrative fee is deducted from the amount paid. For example, on a $200 subscription the refund is $190.</p>
        <p><b>After 7 days:</b> no refund is given. You can still cancel so the subscription does not renew; access continues until the end of the paid year.</p>
        <p><b>How to ask:</b> sign in to <Link to="/account" className="underline">My account</Link> and contact us through the feedback form, giving the email address you subscribed with.</p>
        <p><b>Timing:</b> approved refunds go back to the card you paid with. Your bank may take 5–10 business days to show it.</p>
        <p><b>Access:</b> when a refund is processed, access to subscriber content ends.</p>
        <p>Nothing in this policy limits your rights under the Australian Consumer Law.</p>
      </div>
      <p className="mt-8 text-xs text-muted-foreground">© 2026 Vita Clinical Education. All rights reserved.</p>
    </main>
  );
}
