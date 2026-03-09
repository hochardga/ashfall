# Payment Test Checklist

Use this checklist against the local or preview environment with Polar configured in `sandbox` mode.

## Success path

- [ ] Sign in as a new investigator and complete onboarding.
- [ ] Open `/dashboard` and confirm the premium case shows preview-only copy.
- [ ] Open the premium case, complete the teaser objective, and confirm the paywall appears.
- [ ] Launch checkout from the paywall and confirm Polar opens the hosted session.
- [ ] Complete a monthly checkout successfully.
- [ ] Confirm the app returns to `/account/billing?checkout=success...`.
- [ ] Confirm billing shows a pending-entitlement message until the webhook arrives.
- [ ] Confirm the webhook updates the subscription row and the billing page refresh reveals active entitlement.
- [ ] Return to the premium case and confirm the remaining objectives unlock.

## Cancel flow

- [ ] Start checkout and cancel before payment confirmation.
- [ ] Confirm the app returns with `checkout=cancelled`.
- [ ] Confirm the billing page shows a non-blocking retry prompt.
- [ ] Confirm premium content remains locked.

## Failed payment flow

- [ ] Trigger a failed payment in Polar sandbox.
- [ ] Confirm the billing page or paywall launch path surfaces a retryable error.
- [ ] Confirm `subscriptions.checkoutStatus` reflects the failed state after webhook processing.
- [ ] Confirm premium entitlement does not activate.

## Delayed webhook flow

- [ ] Complete checkout successfully while holding or delaying webhook delivery.
- [ ] Confirm the billing page shows pending entitlement and auto-refreshes every 10 seconds for up to one minute.
- [ ] Deliver the delayed webhook and confirm entitlement flips without requiring a new checkout session.

## Webhook integrity

- [ ] Send a webhook with an invalid signature and confirm the endpoint returns `403`.
- [ ] Replay a valid webhook with the same `webhook-id` and confirm it is treated as a duplicate.
- [ ] Inspect `subscriptionEvents` and confirm event IDs, status transitions, and identifiers are recorded for debugging.
