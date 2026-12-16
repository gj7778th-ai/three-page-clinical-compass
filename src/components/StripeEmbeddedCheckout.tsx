import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { useServerFn } from "@tanstack/react-start";
import { useMemo } from "react";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { createCheckoutSession } from "@/lib/payments.functions";

export function StripeEmbeddedCheckout({ priceId, returnUrl }: { priceId: string; returnUrl: string }) {
  const create = useServerFn(createCheckoutSession);
  const options = useMemo(() => ({
    fetchClientSecret: async () => {
      const r = await create({ data: { priceId, returnUrl, environment: getStripeEnvironment() } });
      if ("error" in r) throw new Error(r.error);
      if (!r.clientSecret) throw new Error("Checkout did not start");
      return r.clientSecret;
    },
  }), [priceId, returnUrl, create]);
  return <div id="checkout"><EmbeddedCheckoutProvider stripe={getStripe()} options={options}><EmbeddedCheckout /></EmbeddedCheckoutProvider></div>;
}
