import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";

let _supabase: ReturnType<typeof createClient> | null = null;
function getSupabase() {
  if (!_supabase) _supabase = createClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_SERVICE_ROLE_KEY"]!);
  return _supabase;
}
const iso = (s?: number) => (s ? new Date(s * 1000).toISOString() : null);

async function upsertSub(sub: any, env: StripeEnv) {
  const userId = sub.metadata?.userId;
  if (!userId) { console.error("No userId in subscription metadata"); return; }
  const item = sub.items?.data?.[0];
  const priceId = item?.price?.lookup_key || item?.price?.metadata?.lovable_external_id || item?.price?.id;
  await (getSupabase().from("subscriptions") as any).upsert({
    user_id: userId, stripe_subscription_id: sub.id, stripe_customer_id: sub.customer,
    product_id: item?.price?.product, price_id: priceId, status: sub.status,
    current_period_start: iso(item?.current_period_start ?? sub.current_period_start),
    current_period_end: iso(item?.current_period_end ?? sub.current_period_end),
    cancel_at_period_end: sub.cancel_at_period_end || false, environment: env, updated_at: new Date().toISOString(),
  }, { onConflict: "stripe_subscription_id" });
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live") return Response.json({ received: true, ignored: "invalid env" });
        const env: StripeEnv = rawEnv;
        try {
          const event = await verifyWebhook(request, env);
          switch (event.type) {
            case "customer.subscription.created":
            case "customer.subscription.updated":
              await upsertSub(event.data.object, env); break;
            case "customer.subscription.deleted":
              await (getSupabase().from("subscriptions") as any).update({ status: "canceled", updated_at: new Date().toISOString() }).eq("stripe_subscription_id", event.data.object.id).eq("environment", env); break;
            default: console.log("Unhandled event:", event.type);
          }
          return Response.json({ received: true });
        } catch (e) {
          console.error("Webhook error:", e);
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
