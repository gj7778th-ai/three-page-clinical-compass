# Test purchase in Stripe test mode

## Goal
Make one full test purchase in the preview and confirm the subscription turns on, the invoice email is triggered, and the account records are saved.

## Steps
1. Create a test reader account in the preview (a made-up email), sign in.
2. Open Subscribe, tick the refund policy box, start payment.
3. Pay in the Stripe test form with card 4242 4242 4242 4242.
4. Check the return page and My account: subscription shows as active, refund consent date shown.
5. Check the records: one active subscription row for the test user (test environment, correct plan and dates) and one refund consent row.
6. Check the invoice: confirm Stripe sent the "invoice paid" event, the app received it without error, and the payment has the receipt email set (this is what makes Stripe email the invoice).
7. Fix anything that fails, then repeat the purchase.
8. Report results in plain words, including anything that could not be confirmed (Stripe does not email real receipts from test mode, so the email itself can only be confirmed by the setting, not an inbox).

## Technical details
- Browser script with Playwright, paying inside the Stripe frame per the sandbox testing guidance.
- Read-only queries on `subscriptions` and `policy_consents`; server logs for `/api/public/payments/webhook`.
- Stripe check via the gateway client: latest invoice status `paid`, payment intent `receipt_email`.
- If the Playwright payment fails twice, give the owner manual test steps instead.
