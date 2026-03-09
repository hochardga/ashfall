# Ashfall

Phase 0 foundations for the Ashfall Investigative Collective web app.

## Stack

- Next.js App Router + TypeScript + Tailwind CSS
- Convex for backend, database, and local development deployments
- Convex Auth with password-based baseline sign-in
- Vitest + Testing Library for unit tests

## Local setup

1. Install dependencies.

```bash
npm install
```

2. Create local env values.

```bash
cp .env.example .env.local
```

3. Start Convex local development and let it populate the deployment values.

```bash
npm run convex:dev
```

When prompted, choose `Start without an account (run Convex locally)` if you want a fully local backend.

4. Configure local Convex Auth signing keys once per deployment.

```bash
npm run convex:auth:keys
```

5. Ensure `.env.local` contains these application values alongside the Convex values written by `convex dev`:

- `CONVEX_SITE_URL` should match `NEXT_PUBLIC_CONVEX_SITE_URL`
- `AUTH_SECRET`
- `POLAR_ACCESS_TOKEN`
- `POLAR_PRODUCT_MONTHLY_ID`
- `POLAR_PRODUCT_ANNUAL_ID`
- `POLAR_SERVER` (`sandbox` for test mode, `production` for live)
- `POLAR_WEBHOOK_SECRET`
- `POLAR_ORGANIZATION_ID`
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_POSTHOG_KEY`
- `NEXT_PUBLIC_POSTHOG_HOST`

6. Start the Next.js app.

```bash
npm run dev
```

## Smoke check

Run the baseline checks:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Manual flow verified in Phase 0:

1. Open `/sign-in`.
2. Create an account with email/password.
3. Confirm first-time auth redirects to `/onboarding`.
4. Submit display name and alias.
5. Confirm protected `/dashboard` renders inside the app shell.
6. Confirm placeholder navigation reaches `/case/[caseSlug]`, `/resolution/[caseSlug]`, and `/account/billing` once authenticated.

## Billing and entitlement flow

Phase 2 adds:

- Convex-backed case progression and solved-state persistence
- Polar checkout creation and customer portal actions
- Polar webhook processing at `POST /api/polar/webhook`
- Server-side premium-case entitlement gating

For test-mode payment validation, follow [docs/payment-test-checklist.md](/Users/gregoryhochard/Development/ashfall/docs/payment-test-checklist.md).
