# Refund policy tick box before payment

## What changes
1. On the Subscribe page, a tick box appears above the Subscribe button: "I have read and accept the refund policy (refunds within 7 days only, less a 5% fee; no refund after 7 days)", with a link to the policy. The Subscribe button stays greyed out until it is ticked.
2. When the box is ticked and payment starts, the consent is saved to the person's account with the date and time and the policy version (dated 10 Dec 2026).
3. My account shows "Refund policy accepted on <date>".
4. Owner can see each subscriber's consent date if a refund is disputed.

## Checks
- Signed in: button disabled until ticked; after ticking, a consent row is saved; My account shows the date.
- A small test that payment cannot start without consent.

## Technical details
- New table `policy_consents` (user_id, policy 'refund', version, accepted_at). RLS: users insert and read their own rows; owner (admin) reads all; no update or delete.
- `createCheckoutSession` in src/lib/payments.functions.ts refuses to start unless the user has a consent row for the current version (server check, not only the UI).
- Tick box in src/routes/subscribe.tsx; consent date in src/components/SubscriberDashboard.tsx.
