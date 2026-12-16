import { COURSE_PRICE_IDS } from "@/lib/courses";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { hasCurrentConsent } from "@/lib/consent";
import { type StripeEnv, createStripeClient, getStripeErrorMessage } from "@/lib/stripe.server";

type CheckoutSessionResult = { clientSecret: string } | { error: string };

/** Only same-site return links (published, preview or local) may be handed to Stripe. */
function safeReturnUrl(u: unknown): string {
  if (typeof u !== "string") throw new Error("Invalid returnUrl");
  const url = new URL(u);
  const h = url.hostname;
  const ok = (url.protocol === "https:" && (h === "three-page-clinical-compass.lovable.app" || h === "vitaclined.com" || h === "www.vitaclined.com" || h.endsWith(".lovable.app") || h.endsWith(".lovableproject.com"))) || h === "localhost";
  if (!ok) throw new Error("Invalid returnUrl");
  return u; // keep Stripe's {CHECKOUT_SESSION_ID} placeholder unencoded
}

async function resolveOrCreateCustomer(stripe: ReturnType<typeof createStripeClient>, options: { email?: string | undefined; userId?: string | undefined }): Promise<string> {
  if (options.userId && !/^[a-zA-Z0-9_-]+$/.test(options.userId)) throw new Error("Invalid userId");
  if (options.userId) {
    const found = await stripe.customers.search({ query: `metadata['userId']:'${options.userId}'`, limit: 1 });
    if (found.data.length) return found.data[0]!.id;
  }
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    if (existing.data.length) {
      const customer = existing.data[0]!;
      const owner = customer.metadata?.["userId"];
      // Never take over a customer that already belongs to another account.
      if (!owner || owner === options.userId) {
        if (options.userId && !owner) await stripe.customers.update(customer.id, { metadata: { ...customer.metadata, userId: options.userId } });
        return customer.id;
      }
    }
  }
  const created = await stripe.customers.create({ ...(options.email && { email: options.email }), ...(options.userId && { metadata: { userId: options.userId } }) });
  return created.id;
}

/** Subscription checkout for the signed-in user; tax calculated and collected at checkout (owner chose the lowest fees). */
export const createCheckoutSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { priceId: string; returnUrl: string; environment: StripeEnv }) => {
    if (!/^[a-zA-Z0-9_-]+$/.test(data.priceId)) throw new Error("Invalid priceId");
    if (!["introductory_yearly", "standard_yearly", ...COURSE_PRICE_IDS].includes(data.priceId)) throw new Error("Unknown plan");
    if (data.environment !== "sandbox" && data.environment !== "live") throw new Error("Invalid environment");
    return { ...data, returnUrl: safeReturnUrl(data.returnUrl) };
  })
  .handler(async ({ data, context }): Promise<CheckoutSessionResult> => {
    try {
      const { data: consents } = await (context.supabase as any).from("policy_consents").select("version").eq("user_id", context.userId).eq("policy", "refund");
      if (!hasCurrentConsent(consents)) return { error: "Please tick that you accept the refund policy before paying." };
      const { userId, supabase } = context;
      const { data: { user } } = await supabase.auth.getUser();
      const stripe = createStripeClient(data.environment);
      const prices = await stripe.prices.list({ lookup_keys: [data.priceId] });
      if (!prices.data.length) throw new Error("Price not found");
      const stripePrice = prices.data[0]!;
      // Email matching only for confirmed addresses, so an unverified sign-in cannot reach another person's billing.
      const customerId = await resolveOrCreateCustomer(stripe, { email: user?.email_confirmed_at ? user.email ?? undefined : undefined, userId });
      const session = await stripe.checkout.sessions.create({
        line_items: [{ price: stripePrice.id, quantity: 1 }],
        mode: "subscription",
        ui_mode: "embedded_page",
        return_url: data.returnUrl,
        customer: customerId,
        customer_update: { address: "auto" },
        automatic_tax: { enabled: true },
        metadata: { userId, managed_payments: "false" },
        subscription_data: { metadata: { userId } },
      });
      return { clientSecret: session.client_secret ?? "" };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });

const envOk = (e: StripeEnv) => { if (e !== "sandbox" && e !== "live") throw new Error("Invalid environment"); };

/** Stripe-hosted billing page to renew, cancel or change card. */
export const createPortalSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { returnUrl: string; environment: StripeEnv }) => { envOk(data.environment); return { ...data, returnUrl: safeReturnUrl(data.returnUrl) }; })
  .handler(async ({ data, context }): Promise<{ url: string } | { error: string }> => {
    const { data: sub } = await context.supabase.from("subscriptions").select("stripe_customer_id").eq("user_id", context.userId).eq("environment", data.environment).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!sub?.stripe_customer_id) return { error: "No subscription found yet." };
    try {
      const portal = await createStripeClient(data.environment).billingPortal.sessions.create({ customer: sub.stripe_customer_id, return_url: data.returnUrl });
      return { url: portal.url };
    } catch (error) { return { error: getStripeErrorMessage(error) }; }
  });

export type InvoiceRow = { id: string; status: string | null; amount: number; currency: string; created: string | null; url: string | null };

/** Payment history for the signed-in user's own customer record. */
export const getPaymentHistory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { environment: StripeEnv }) => { envOk(data.environment); return data; })
  .handler(async ({ data, context }): Promise<{ invoices: InvoiceRow[] } | { error: string }> => {
    const { data: sub } = await context.supabase.from("subscriptions").select("stripe_customer_id").eq("user_id", context.userId).eq("environment", data.environment).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!sub?.stripe_customer_id) return { invoices: [] };
    try {
      const list = await createStripeClient(data.environment).invoices.list({ customer: sub.stripe_customer_id, limit: 50 });
      return { invoices: list.data.map((i) => ({ id: i.id ?? "", status: i.status ?? null, amount: (i.amount_paid ?? 0) / 100, currency: i.currency, created: i.created ? new Date(i.created * 1000).toISOString() : null, url: i.hosted_invoice_url ?? null })) };
    } catch (error) { return { error: getStripeErrorMessage(error) }; }
  });
