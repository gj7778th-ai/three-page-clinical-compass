# Course subscriptions on the front page

## What visitors will see
- Each course card on the front page gets its own yearly price and a Subscribe button:

| Course | Price (AUD / year) |
| --- | --- |
| Cannabis Medicine Course | $300 |
| Functional & Integrative Medicine Course | $300 |
| ECG Course | $50 |
| Teleconsultation Skills Course | $100 |

- Subscribe opens a course page (/subscribe/<course>) with the same card checkout, refund-policy tick box (7 days, less 5%) and emailed invoice that GP Atlas uses. Each plan renews yearly until cancelled.
- While a course is "Coming soon", its card shows the price with "Opening soon" and visitors can't pay yet. Once you open a course, Subscribe goes live. Your owner switch per card controls this.
- After paying, the card shows "Subscribed – open course" for that person. My account lists every course plan with its renewal date and a Manage billing link.
- A course subscription does not unlock GP Atlas, and a GP Atlas subscription does not unlock a course. Your free access codes still cover GP Atlas only.

## Limits to know
The courses are separate apps. Payment and the subscriber list live here, but each course app must also check, on its own sign-in, that the person has paid. Otherwise anyone with the app's address can open it. I'll add a small check address here that the course apps can ask "is this email subscribed to course X?". Wiring each course app to it is done in that app's own project.

## Technical details
- Payments: create four yearly Stripe products in test mode (single quantity, SaaS tax code). Price lookup keys: cannabis_course_yearly 30000, functional_course_yearly 30000, ecg_course_yearly 5000, teleconsult_course_yearly 10000 (AUD). Live copies sync on publish.
- hub_projects: add nullable price_id text and price_aud integer columns (additive migration), and fill them for the four rows.
- src/lib/subscription.ts: GP Atlas access reads only GP Atlas price ids (introductory_yearly, standard and FREE_ACCESS). Today it reads the newest row of any kind, so a course purchase would otherwise unlock the Atlas. Add useCourseSubscription(uid, priceId).
- Webhook already stores price_id per row; the lookup key resolution is unchanged.
- New route src/routes/subscribe.$course.tsx reuses StripeEmbeddedCheckout with the course price id; createCheckoutSession lets through only price ids found in hub_projects or the Atlas plans.
- src/routes/index.tsx: price, Subscribe or Subscribed button per card; disabled while coming_soon.
- account.tsx and SubscriberDashboard: list course subscriptions.
- Cross-app check: src/routes/api/public/course-access.ts takes a course key and the caller's sign-in token for this backend, and answers only active true/false for that signed-in user, so it returns no private data.
- Tests: Atlas access ignores course rows; course access only for its own price id and while the plan is active or within its paid period.
- Browser check: a card shows its price; the course checkout opens in test mode; after a test payment, only that card shows Subscribed and the Atlas stays locked.
