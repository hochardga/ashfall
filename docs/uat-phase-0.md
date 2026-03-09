# Phase 0 Local UAT

## Scope

This UAT guide covers the Phase 0 foundation work:

- local app startup
- Convex connectivity
- password-based sign-up and sign-in
- first-time redirect to onboarding
- onboarding completion
- protected route gating
- app shell and placeholder routes for dashboard, case, resolution, and billing

Out of scope for this pass:

- real case progression
- evidence unlock logic
- checkout and billing transactions
- analytics validation
- polished mobile QA beyond a basic responsive spot check

## Before you start

- Use Node `20.11+`.
- Run everything from the repo root.
- Use a fresh email address for new-account tests.
- Make sure `NEXT_PUBLIC_APP_URL` in `.env.local` matches the port you will use for `npm run dev`.

Suggested test data:

- Primary email: `uat+phase0-<timestamp>@example.test`
- Password: `Evidence123`
- Display name: `Phase Zero Tester`
- Alias: `phase-zero-tester`
- Secondary email for duplicate-alias test: `uat+phase0-second-<timestamp>@example.test`

## Local setup

1. Install dependencies.

```bash
npm install
```

2. If `.env.local` does not exist yet, create it.

```bash
cp .env.example .env.local
```

3. Start Convex.

```bash
npm run convex:dev
```

If prompted, choose `Start without an account (run Convex locally)` for a local-only setup.

4. Configure Convex Auth signing keys for the active local deployment.

```bash
npm run convex:auth:keys
```

5. Start Next.js.

```bash
npm run dev
```

If your `.env.local` is set to `NEXT_PUBLIC_APP_URL=http://127.0.0.1:3001`, either update that value or run:

```bash
npm run dev -- --port 3001
```

6. Optional engineering sanity check before manual UAT.

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Known Phase 0 expectations

- The case, resolution, and billing pages are placeholders by design.
- Billing actions are visible but disabled.
- A missing `/favicon.ico` request may show as a harmless 404 during local testing.

## Test cases

### UAT-001 Public app loads

Precondition: signed out.

Steps:

1. Open `/`.
2. Confirm the marketing page renders.
3. Confirm the `Convex Probe` section appears.

Expected:

- The page loads without a server error.
- The `Convex Probe` block shows a connected response.

Result:

- [x] Pass
- [ ] Fail
- Notes:

### UAT-002 Protected routes redirect to sign-in

Precondition: signed out.

Steps:

1. Open `/dashboard` directly.
2. Repeat for `/case/nightglass-archive`, `/resolution/nightglass-archive`, and `/account/billing`.

Expected:

- Each protected route redirects to `/sign-in`.
- The sign-in URL preserves a `next=` query parameter.

Result:

- [x] Pass
- [ ] Fail
- Notes:

### UAT-003 Create a new account

Precondition: signed out, using a fresh email.

Steps:

1. Open `/sign-in`.
2. Switch to `Create Account`.
3. Enter the primary email and password.
4. Submit the form.

Expected:

- Account creation succeeds.
- The app redirects to `/onboarding` instead of `/dashboard`.

Result:

- [x] Pass
- [ ] Fail
- Notes:

### UAT-004 Onboarding validation

Precondition: newly created account on `/onboarding`.

Steps:

1. Try submitting with both fields empty.
2. Enter a display name only and submit.
3. Enter an alias with spaces or invalid punctuation and submit.
4. Provide valid values, then pause before submitting.

Expected:

- Required-field validation prevents an empty submission.
- Alias validation rejects invalid formats.
- The form accepts a valid display name and valid alias.

Result:

- [x] Pass
- [ ] Fail
- Notes:

### UAT-005 Complete onboarding and enter dashboard

Precondition: valid onboarding values ready.

Steps:

1. Submit onboarding with the chosen display name and alias.
2. Wait for redirect.

Expected:

- The app redirects to `/dashboard`.
- The left navigation shell is visible.
- The dashboard greets the user by display name.
- The alias appears in the shell profile card.

Result:

- [x] Pass
- [ ] Fail
- Notes:

### UAT-006 Dashboard shell and navigation

Precondition: signed in and onboarded.

Steps:

1. Review the left navigation and top banner.
2. Confirm there are links for Dashboard, Field File, Resolution, and Billing.
3. Confirm the current route is visually highlighted.

Expected:

- The dark noir shell renders consistently.
- Navigation labels and profile details are visible.
- The active route has a distinct selected state.

Result:

- [x] Pass
- [ ] Fail
- Notes:

### UAT-007 Case placeholder route

Precondition: signed in and onboarded.

Steps:

1. Open `/case/nightglass-archive`.
2. Confirm the main content updates.

Expected:

- The page stays inside the authenticated shell.
- The route shows a case title of `Nightglass Archive`.
- Placeholder case/objective content is visible.

Result:

- [x] Pass
- [ ] Fail
- Notes:

### UAT-008 Resolution placeholder route

Precondition: signed in and onboarded.

Steps:

1. Open `/resolution/nightglass-archive`.
2. Confirm the main content updates.

Expected:

- The page stays inside the authenticated shell.
- Resolution placeholder content is visible.
- No auth loop or error occurs.

Result:

- [x] Pass
- [ ] Fail
- Notes:

### UAT-009 Billing placeholder route

Precondition: signed in and onboarded.

Steps:

1. Open `/account/billing`.
2. Review the action buttons.

Expected:

- The page stays inside the authenticated shell.
- Billing placeholder copy is visible.
- Membership action buttons render as disabled.

Result:

- [x] Pass
- [ ] Fail
- Notes:

### UAT-010 Existing user sign-in bypasses onboarding

Precondition: existing onboarded account available.

Steps:

1. Sign out.
2. Sign back in with the same account.

Expected:

- The app signs in successfully.
- The user lands on `/dashboard` or the requested `next` route.
- The user is not sent back to onboarding.

Result:

- [x] Pass
- [ ] Fail
- Notes:

### UAT-011 Sign out restores auth gating

Precondition: signed in.

Steps:

1. Click `Sign Out` from the shell.
2. Try opening `/dashboard` again.

Expected:

- The app signs the user out.
- Protected routes redirect back to `/sign-in`.

Result:

- [x] Pass
- [ ] Fail
- Notes:

### UAT-012 Responsive spot check

Precondition: signed in and onboarded.

Steps:

1. Open browser responsive mode.
2. Check a narrow mobile width around `390px`.
3. Review `/dashboard` and `/case/nightglass-archive`.

Expected:

- The shell remains usable.
- Text does not overflow badly.
- Primary actions and nav remain reachable.

Result:

- [x] Pass
- [ ] Fail
- Notes:

## Optional edge-case test

### UAT-013 Duplicate alias rejection

Precondition: one account already owns the alias you chose.

Steps:

1. Open a new private/incognito browser session.
2. Create a second account with a fresh email.
3. On onboarding, try to reuse the first account's alias.

Expected:

- The submission is rejected.
- The user sees an alias-taken error.
- The page remains on onboarding.

Result:

- [x] Pass
- [ ] Fail
- Notes:

## Exit checklist

- [x] All critical tests passed
- [ ] If any failures occurred, they were written down with route, repro steps, and screenshots if needed
- [ ] If any unclear behavior remained, it was labeled as either expected placeholder behavior or a bug
