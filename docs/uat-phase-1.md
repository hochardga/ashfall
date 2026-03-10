# Phase 1 Local UAT

## Scope

- Source reviewed: `codex/phase-1/core-investigation-loop`
- Base comparison: merge base `2f9b619c9d1e2e5f94311ad73acf1346353265e0` against `origin/main`
- Intended audience: founder, QA, or manual tester validating the Phase 1 investigation loop

This UAT guide covers the Phase 1 user-facing changes:

- seeded case library on the dashboard
- first-case start and resume flows
- case briefing, objective ladder, and evidence locker/viewer
- objective submission with incorrect/correct feedback
- director update modal and next-objective progression
- solved-case routing to the resolution placeholder
- support fallback when an in-progress case points at a missing objective

Out of scope for this pass:

- final debrief narrative and branching outcomes beyond the existing resolution placeholder
- billing and entitlement checks
- analytics verification inside PostHog
- admin tooling for authoring or publishing cases

## UAT Setup

### Global Setup

- Use Node `20.11+`.
- Run all commands from the repo root.
- Use a fresh email address for new-account checks.
- If `.env.local` does not exist yet, create it with `cp .env.example .env.local`.
- Start Convex locally with `npm run convex:dev`.
- Configure auth keys for the active local deployment with `npm run convex:auth:keys`.
- Seed the launch cases with `npm run seed:cases`.
- Start the app with `npm run dev`.
- Optional engineering sanity check before manual UAT:
  - `npm run lint`
  - `npm run typecheck`
  - `npm run test`
  - `npm run build`

Suggested test data:

- Primary email: `uat+phase1-<timestamp>@example.test`
- Password: `Evidence123`
- Display name: `Phase One Tester`
- Alias: `phase-one-tester`

### Scenario-Specific Setup Notes

- This UAT assumes the seeded launch files exist: `Nightglass Archive` and `The Amber Vault`.
- If the seed step is skipped, the dashboard empty state is expected and most scenarios below should be treated as blocked.
- The support-fallback bug-fix scenario requires a developer to corrupt or remove the current objective record for an already in-progress case. Skip that scenario if you do not have direct data access.

## Change Summary

### Features

- The dashboard now shows a seeded case library with progress-aware actions for each file: `Start case`, `Resume objective`, or `Open debrief`.
- Starting a case now opens a full investigation workspace with the case briefing, current objective, progression map, and unlocked evidence.
- Evidence can now be reviewed directly inside the case route, including document, transcript, and photo entries.
- Submitting a correct conclusion now opens a director update modal, advances the investigation, and routes solved cases to the debrief path.
- Returning investigators can resume a case at the active objective through the dashboard and the objective query parameter on the case route.
- Phase 1 ships with two seeded investigations so the core loop can be exercised locally without manual content entry.

### Minor Changes

- The dashboard adds a progress snapshot for the active file and total closed files.
- The objective ladder now labels each step as `Active`, `Review`, `Closed`, or `Locked`.
- The case library and investigation screen include clearer empty and loading states while data is still loading or unavailable.
- Photo evidence now supports zoom, reset, and drag-to-pan controls inside the evidence viewer.

### Bug Fixes

- If a case is in progress but its current objective record is missing, the case route now surfaces a support message and blocks submission/progression actions instead of silently falling back to another objective.

## Test Scenarios

### UAT-01: First-time user lands on the seeded dashboard

- Priority: High
- Preconditions: Local setup is complete and you are signed out.
- Scenario Setup: Use a fresh email address that has not been used in this local environment.
- Steps:
  1. Open `/sign-in`.
  2. Create a new account with the suggested email and password.
  3. Complete onboarding with the suggested display name and alias.
  4. Wait for the redirect to `/dashboard`.
- Step-Specific Setup Notes:
  - None.
- Expected Result: The authenticated shell loads, the dashboard renders without error, and the case library shows the seeded launch files instead of an empty placeholder.

### UAT-02: Start `Nightglass Archive` from the dashboard

- Priority: High
- Preconditions: You are signed in, onboarded, and have not started `Nightglass Archive` yet.
- Scenario Setup: Confirm the `Nightglass Archive` card shows a `Start case` action.
- Steps:
  1. Open `/dashboard`.
  2. Click `Start case` on `Nightglass Archive`.
  3. Wait for navigation to the case route.
  4. Review the initial case screen.
- Step-Specific Setup Notes:
  - None.
- Expected Result: The app opens `/case/nightglass-archive`, the case status changes to `in progress`, the first objective is active, and unlocked evidence is visible on the right side of the investigation screen.

### UAT-03: Review evidence inside the investigation workspace

- Priority: High
- Preconditions: `Nightglass Archive` is in progress on its first objective.
- Scenario Setup: None.
- Steps:
  1. On the `Nightglass Archive` case page, review the case briefing card.
  2. In the evidence locker, select a document or transcript entry.
  3. Confirm the evidence viewer updates to show the selected item.
  4. Select a photo entry such as `Lobby camera still`.
  5. Use `Zoom in`, drag the image, then use `Reset`.
- Step-Specific Setup Notes:
  - If the photo entry is not already visible, first confirm you are still on the first objective for `Nightglass Archive`.
- Expected Result: Selecting evidence updates the viewer in place, text-based evidence renders readable content, and photo evidence can be zoomed and panned without breaking the rest of the case layout.

### UAT-04: Incorrect answer returns actionable feedback

- Priority: High
- Preconditions: `Nightglass Archive` is in progress on objective 1, `Trace the unseen exit`.
- Scenario Setup: None.
- Steps:
  1. Stay on the active objective panel.
  2. Enter an incorrect answer such as `front desk`.
  3. Click `Send to director`.
- Step-Specific Setup Notes:
  - None.
- Expected Result: The page stays on the same objective, no director update modal opens, and the form shows visible feedback explaining that the conclusion did not hold.

### UAT-05: Correct answer unlocks the next objective and director update

- Priority: High
- Preconditions: `Nightglass Archive` is still in progress on objective 1.
- Scenario Setup: None.
- Steps:
  1. Enter a correct answer for objective 1, such as `freight elevator`.
  2. Click `Send to director`.
  3. Review the `Director update` modal.
  4. Click `Continue investigation`.
  5. Review the objective ladder and current objective panel.
- Step-Specific Setup Notes:
  - The seeded accepted answers for the first `Nightglass Archive` objective include `freight elevator`, `she took the freight elevator`, and `mara used the freight elevator`.
- Expected Result: The modal opens with director update copy, objective 1 becomes closed, objective 2 becomes active, and the case remains on the investigation route rather than returning to the dashboard.

### UAT-06: Resume an active case from the dashboard

- Priority: Medium
- Preconditions: `Nightglass Archive` is in progress and has not been fully solved.
- Scenario Setup: Progress the case until objective 2 is active, then navigate back to `/dashboard`.
- Steps:
  1. Confirm the `Nightglass Archive` card now shows `Resume objective`.
  2. Click `Resume objective`.
  3. Wait for the case page to load.
  4. Confirm the active objective shown on the case page matches the dashboard progress state.
- Step-Specific Setup Notes:
  - None.
- Expected Result: The dashboard routes back into the same case at the current objective, and the investigation screen opens on the active step rather than resetting to objective 1.

### UAT-07: Solve a seeded case and reach the debrief placeholder

- Priority: High
- Preconditions: `Nightglass Archive` is in progress.
- Scenario Setup: None.
- Steps:
  1. Complete objective 2 with a correct answer such as `maintenance hatch`.
  2. Continue past the director update.
  3. Complete objective 3 with a correct answer such as `ellis voss`.
  4. Review the final director update modal.
  5. Click `Open debrief`.
  6. Return to `/dashboard`.
- Step-Specific Setup Notes:
  - The seeded accepted answers for objective 2 include `maintenance hatch`, `skylight maintenance hatch`, and `the maintenance hatch`.
  - The seeded accepted answers for objective 3 include `ellis voss`, `deputy curator ellis voss`, and `voss`.
- Expected Result: The app routes to `/resolution/nightglass-archive`, the existing resolution placeholder renders inside the authenticated shell, and the dashboard now shows the case as solved with an `Open debrief` action.

### UAT-08: Start the second seeded case

- Priority: Medium
- Preconditions: You are signed in and the dashboard shows `The Amber Vault`.
- Scenario Setup: None.
- Steps:
  1. From `/dashboard`, start `The Amber Vault`.
  2. Confirm the case route opens successfully.
  3. Review the first objective title and initial evidence set.
  4. Return to `/dashboard`.
- Step-Specific Setup Notes:
  - None.
- Expected Result: The second seeded investigation can be opened independently of `Nightglass Archive`, and the dashboard reflects its progress as an in-progress file after it has been started.

### UAT-09: Missing current objective shows support fallback

- Priority: Medium
- Preconditions: A developer has prepared an in-progress case whose `currentObjectiveId` no longer points to an existing objective.
- Scenario Setup: Developer-only data manipulation required.
- Steps:
  1. Open the affected case route while signed in as the user tied to that broken progress record.
  2. Review the case briefing and objective panel.
  3. Attempt to find a normal submission action.
- Step-Specific Setup Notes:
  - Expected support copy is: `Your active objective is unavailable. Contact support@ashfallcollective.com.`
- Expected Result: The case page stays stable, the support warning is visible, and normal progression controls are suppressed so the tester cannot submit an answer against the wrong objective.

## Regression Checks

- Protected routes such as `/dashboard`, `/case/nightglass-archive`, and `/resolution/nightglass-archive` should still redirect signed-out users to `/sign-in`.
- Onboarded users should return to the dashboard and case routes without being forced back through onboarding.
- Refreshing an in-progress or solved case should preserve its status badges and available action labels.
- Selecting evidence with missing content or a missing photo asset should keep the case screen stable and show an in-context fallback state.
- The solved-case route should remain the Phase 1 placeholder rather than a full narrative debrief.

## Assumptions / Open Questions

- Analytics events are wired for case start, objective submission, objective unlock, and case solved, but this document does not include a PostHog validation procedure.
- The resolution route is intentionally a placeholder in Phase 1, so manual testers should verify routing and shell stability rather than final narrative content.
- The missing-objective fallback scenario is conditional because there is no standard UI path that creates that broken state.
