import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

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

function Subscribe() {
  const [done, setDone] = useState(false);
  return (
    <div className="mx-auto max-w-xl p-6">
      <Link to="/" className="text-sm underline">← GP Atlas</Link>
      <h1 className="mt-4 font-display text-4xl font-bold text-navy">Subscribe</h1>
      <ul className="ticks mt-4 text-base">
        <li><span>Every patient presentation sheet, printable on A4</span></li>
        <li><span>Specialities & conditions by body system</span></li>
        <li><span>Skills, procedures, GP aids and reference guides</span></li>
      </ul>
      <div className="mt-6 rounded-lg border bg-card p-5">
        <div className="font-semibold">Subscriptions are coming soon.</div>
        {done ? <p className="mt-2 text-primary">Thank you – subscriptions are not open yet. Please check back soon.</p> :
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
          <input type="email" required placeholder="Your email" className="flex-1 rounded-md border px-3 py-2" />
          <button className="rounded-md bg-destructive px-4 py-2 font-semibold text-destructive-foreground">Subscribe</button>
        </form>}
      </div>
    </div>
  );
}
