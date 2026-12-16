import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy policy – GP Atlas" }, { name: "description", content: "How GP Atlas collects, uses and protects your information." }, { property: "og:title", content: "Privacy policy – GP Atlas" }, { property: "og:description", content: "How GP Atlas handles your information." }] }),
  component: Privacy,
});

function Privacy() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/atlas" className="text-sm underline">← Home</Link>
      <h1 className="mt-4 font-display text-4xl font-bold text-navy">Privacy policy</h1>
      <div className="mt-6 space-y-4 text-base">
        <p>GP Atlas is published by Vita Clinical Education. This policy explains what information we collect and how we use it, consistent with the Australian Privacy Principles.</p>
        <h2 className="font-display text-2xl font-bold">Your account</h2>
        <p>When you create an account we store your email address and sign-in details so you can sign in and so we know which content you can open. If you sign in with Google, Google shares your name and email address with us. Signing in stores a session in your browser that keeps you signed in.</p>
        <h2 className="font-display text-2xl font-bold">Payments</h2>
        <p>Subscriptions are paid through Stripe. Your card details go directly to Stripe and are never stored by us. We keep a record of your subscription status, plan and renewal date. Stripe's privacy policy explains how it handles payment information.</p>
        <h2 className="font-display text-2xl font-bold">Exam practice progress</h2>
        <p>Your Exam Studio and case discussion scores are saved only in your own browser. They are not sent to us, and clearing your browser data removes them.</p>
        <h2 className="font-display text-2xl font-bold">Feedback and inaccuracy reports</h2>
        <p>If you send feedback or report an inaccuracy, we store what you write and, if you are signed in, your account, so we can review and reply.</p>
        <h2 className="font-display text-2xl font-bold">Visitor statistics</h2>
        <p>We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you.</p>
        <p>The statistics cover the pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, which buttons and links are clicked, and actions in the app such as submitting an exam station. This analytics uses no cookies, stores nothing on your device, doesn't keep IP addresses and doesn't identify you. Detailed data is kept for 90 days and daily summaries for a year. Lovable collects this data for us. <a href="https://lovable.dev/privacy" className="underline" target="_blank" rel="noreferrer">Lovable's privacy policy</a> explains how it handles it.</p>
        <h2 className="font-display text-2xl font-bold">Cookies</h2>
        <p>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p>
        <p>Pages load fonts from Google Fonts, which receives your browser's request for the font files.</p>
        <h2 className="font-display text-2xl font-bold">Sharing and storage</h2>
        <p>We do not sell your information. It is shared only with the services that run the site (hosting, database, sign-in and payments) and may be stored outside Australia.</p>
        <h2 className="font-display text-2xl font-bold">Your choices</h2>
        <p>You can ask to see, correct or delete your account information through the feedback form in <Link to="/account" className="underline">My account</Link>. You may also complain to the Office of the Australian Information Commissioner.</p>
      </div>
      <p className="mt-8 text-xs text-muted-foreground">© 2026 Vita Clinical Education. All rights reserved.</p>
    </main>
  );
}
