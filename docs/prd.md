# PRD - Ashfall Investigative Collective

## 1. Overview

### Product Summary
Ashfall Investigative Collective brings digital murder-mystery cases to phone and web and immerses each user as an investigator in a fictional agency. The MVP is a web-first release built with Next.js and Convex, designed to deliver premium, text-rich, objective-driven investigations. The core loop is onboarding -> case briefing -> evidence review -> objective completion -> case resolution, with paid subscription access to the case library.

### Objective
This PRD defines the MVP implementation for a 4-8 week solo-founder build: immersive signup, two polished cases, objective progression, multimedia evidence viewing, final resolution flow, and subscription gating. It excludes multiplayer, native mobile apps, and user-generated cases.

### Market Differentiation
The technical implementation must preserve two differentiators at all times: premium narrative clarity and low-friction access. That means fast startup, clean evidence readability, deterministic objective logic, and reliable progression persistence. If core interactions feel vague or brittle, Ashfall becomes another shallow digital mystery and loses its primary competitive edge.

### Magic Moment
Magic moment: the user connects subtle clues from separate evidence items, submits an objective, and unlocks a director update that reframes the case. The platform must make this seamless by ensuring evidence retrieval is fast, objective submission validates correctly, and unlock states update in real time.

### Success Criteria
- Time from account creation to first objective submission: <= 20 minutes median
- First meaningful page render on broadband: <= 2.0s LCP for dashboard
- Objective submission and unlock response: <= 500ms p95 backend latency
- Closed beta target: 80% case completion among active testers
- All P0 requirements implemented with passing automated checks and manual QA scripts

## 2. Technical Architecture

### Architecture Overview
```mermaid
flowchart LR
  U[User Browser] --> N[Next.js App Router Frontend]
  N --> C[Convex Functions<br/>queries mutations actions]
  C --> D[Convex Database]
  C --> A[Convex Auth]
  N --> P[Polar Checkout]
  P --> W[Webhook Endpoint on Convex Action]
  W --> D
  N --> AN[PostHog Analytics]
```

### Chosen Stack
| Layer | Choice | Rationale |
|---|---|---|
| Frontend | Next.js | Web-first strategy for fastest initial launch, strong ecosystem support, and high implementation velocity with the option to expand to mobile later. |
| Backend | Convex | Fast solo development with TypeScript-native backend functions, real-time updates, and minimal infrastructure overhead. |
| Database | Convex Database | Native fit with Convex backend, reducing setup complexity while supporting evolving case and evidence data models. |
| Auth | Convex Auth | Native integration with Convex for low-friction implementation of immersive investigator account flows. |
| Payments | Polar | Fast subscription setup aligned with a lean MVP and recurring case-based membership model. |

### Stack Integration Guide
Setup order:
1. Initialize Next.js (`create-next-app`) with TypeScript + App Router.
2. Install Convex and generate client bindings (`convex dev`).
3. Add Convex Auth (`@convex-dev/auth`) and configure auth provider callbacks.
4. Define Convex schema for users, cases, objectives, evidence, and subscriptions.
5. Build core queries/mutations first; then wire React components with `useQuery`/`useMutation`.
6. Add Polar product/price setup and checkout session flow.
7. Implement webhook ingestion to update `subscriptions` table entitlements.
8. Add analytics and feature flags for closed beta instrumentation.

Required environment variables:
- `NEXT_PUBLIC_CONVEX_URL`
- `CONVEX_DEPLOYMENT`
- `AUTH_SECRET`
- `AUTH_GOOGLE_ID` (optional social)
- `AUTH_GOOGLE_SECRET` (optional social)
- `POLAR_ACCESS_TOKEN`
- `POLAR_WEBHOOK_SECRET`
- `POLAR_ORGANIZATION_ID`
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_POSTHOG_KEY`
- `NEXT_PUBLIC_POSTHOG_HOST`

Integration gotchas:
- Convex auth user IDs must be the single source of truth for all user-linked records.
- Do not trust client-side payment status; entitlement is set only from verified webhook events.
- Objective completion mutations must be idempotent to prevent duplicate unlocks on retries.
- Keep evidence asset metadata in Convex, but store heavy binaries in Convex file storage.

### Repository Structure
```text
ashfall/
├── src/
│   ├── app/
│   │   ├── (marketing)/page.tsx
│   │   ├── (auth)/sign-in/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── case/[caseSlug]/page.tsx
│   │   ├── case/[caseSlug]/objective/[objectiveSlug]/page.tsx
│   │   ├── resolution/[caseSlug]/page.tsx
│   │   ├── account/billing/page.tsx
│   │   └── api/polar/webhook/route.ts
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── features/
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── polar.ts
│   │   ├── analytics.ts
│   │   └── validation.ts
│   ├── styles/
│   │   └── tokens.css
│   └── types/
│       └── domain.ts
├── convex/
│   ├── schema.ts
│   ├── auth.config.ts
│   ├── users.ts
│   ├── cases.ts
│   ├── objectives.ts
│   ├── evidence.ts
│   ├── submissions.ts
│   ├── subscriptions.ts
│   └── webhooks.ts
├── public/
│   ├── evidence/
│   └── marketing/
├── docs/
├── package.json
├── tailwind.config.ts
└── convex.json
```

### Infrastructure & Deployment
- Frontend: Vercel for Next.js deployment preview + production.
- Backend/database/auth: Convex Cloud.
- Payments: Polar hosted checkout + webhook delivery to app endpoint.
- Analytics: PostHog cloud free tier for launch instrumentation.

CI/CD:
- GitHub Actions for `npm run lint`, `npm run typecheck`, `npm run test`, and build preview checks.
- Protected `main` with PR reviews before merge.

### Security Considerations
- Session-based auth through Convex Auth; no custom token logic on client.
- Authorization enforced in every mutation/query via `ctx.auth.getUserIdentity()` checks.
- Server-side input validation with Convex `v` validators and Zod for route-level payloads.
- Webhook signature verification mandatory for Polar events.
- Rate limit objective submissions and auth endpoints to reduce abuse.
- Store no sensitive card data; rely on Polar-hosted flows.

### Cost Estimate
Estimated monthly cost at <1000 users:
- Vercel: $0-$20 (hobby/pro tier depending traffic)
- Convex: $0-$25 (starter usage)
- Polar: transaction fees only until paid threshold plan
- PostHog: $0 for early event volume
- Domain/email tooling: $10-$20

Expected range first 6 months: **$20-$65/month** before meaningful scale.

## 3. Data Model

### Entity Definitions

```typescript
// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    authUserId: v.string(),
    email: v.string(),
    displayName: v.string(),
    investigatorAlias: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_authUserId", ["authUserId"]).index("by_email", ["email"]),

  cases: defineTable({
    slug: v.string(),
    title: v.string(),
    synopsis: v.string(),
    difficulty: v.union(v.literal("standard"), v.literal("advanced")),
    coverImageUrl: v.optional(v.string()),
    isPublished: v.boolean(),
    sortOrder: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_slug", ["slug"]).index("by_isPublished_sortOrder", ["isPublished", "sortOrder"]),

  objectives: defineTable({
    caseId: v.id("cases"),
    slug: v.string(),
    title: v.string(),
    prompt: v.string(),
    order: v.number(),
    unlockType: v.union(v.literal("start"), v.literal("after_objective")),
    unlockObjectiveId: v.optional(v.id("objectives")),
    expectedAnswerHash: v.string(),
    directorUpdateMarkdown: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_caseId_order", ["caseId", "order"]).index("by_caseId_slug", ["caseId", "slug"]),

  evidenceItems: defineTable({
    caseId: v.id("cases"),
    objectiveId: v.optional(v.id("objectives")),
    slug: v.string(),
    title: v.string(),
    evidenceType: v.union(v.literal("document"), v.literal("transcript"), v.literal("photo")),
    fileStorageId: v.optional(v.id("_storage")),
    bodyMarkdown: v.optional(v.string()),
    sortOrder: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_caseId_sortOrder", ["caseId", "sortOrder"]).index("by_caseId_slug", ["caseId", "slug"]),

  caseProgress: defineTable({
    userId: v.id("users"),
    caseId: v.id("cases"),
    status: v.union(v.literal("not_started"), v.literal("in_progress"), v.literal("solved")),
    currentObjectiveId: v.optional(v.id("objectives")),
    completedObjectiveIds: v.array(v.id("objectives")),
    startedAt: v.optional(v.number()),
    solvedAt: v.optional(v.number()),
    updatedAt: v.number(),
  }).index("by_userId_caseId", ["userId", "caseId"]).index("by_userId_status", ["userId", "status"]),

  objectiveSubmissions: defineTable({
    userId: v.id("users"),
    caseId: v.id("cases"),
    objectiveId: v.id("objectives"),
    answer: v.string(),
    isCorrect: v.boolean(),
    submittedAt: v.number(),
  }).index("by_userId_objectiveId", ["userId", "objectiveId"]).index("by_caseId_objectiveId", ["caseId", "objectiveId"]),

  subscriptions: defineTable({
    userId: v.id("users"),
    polarCustomerId: v.string(),
    polarSubscriptionId: v.string(),
    plan: v.union(v.literal("monthly"), v.literal("annual")),
    status: v.union(v.literal("active"), v.literal("past_due"), v.literal("canceled"), v.literal("incomplete")),
    currentPeriodEnd: v.number(),
    updatedAt: v.number(),
  }).index("by_userId", ["userId"]).index("by_polarSubscriptionId", ["polarSubscriptionId"]),
});
```

### Relationships
- `users` 1:many `caseProgress` via `caseProgress.userId`.
- `cases` 1:many `objectives` via `objectives.caseId`.
- `cases` 1:many `evidenceItems` via `evidenceItems.caseId`.
- `objectives` 1:many `objectiveSubmissions` via `objectiveSubmissions.objectiveId`.
- `users` 1:many `objectiveSubmissions` via `objectiveSubmissions.userId`.
- `users` 1:0..1 active `subscriptions` row (latest status source).

Cascade behavior:
- Cases cannot be hard-deleted in MVP; use `isPublished=false` to avoid orphan records.
- User deletes are admin-only and should soft-delete for auditability.

### Indexes
- `users.by_authUserId`: fast auth session hydration.
- `cases.by_isPublished_sortOrder`: library rendering in stable order.
- `objectives.by_caseId_order`: progression lookup and sequential loading.
- `caseProgress.by_userId_caseId`: direct resume-state fetch.
- `subscriptions.by_userId`: entitlement check on gated routes.

## 4. API Specification

### API Design Philosophy
Use Convex queries/mutations/actions (RPC-style) instead of REST. All client calls go through typed Convex functions. Queries are read-only and reactive where helpful. Mutations handle state changes with server-side authorization checks. Errors return typed objects with stable `code` values (`UNAUTHORIZED`, `NOT_FOUND`, `INVALID_INPUT`, `PAYMENT_REQUIRED`). Pagination uses cursor-based patterns for long evidence/case lists.

### Endpoints

```typescript
// convex/users.ts
query("users.me", {
  args: {},
  returns: v.union(v.null(), v.object({
    id: v.id("users"),
    displayName: v.string(),
    investigatorAlias: v.string(),
    email: v.string(),
  })),
  handler: async (ctx) => { /* ... */ }
});

mutation("users.completeOnboarding", {
  args: { displayName: v.string(), investigatorAlias: v.string() },
  returns: v.id("users"),
  handler: async (ctx, args) => { /* upsert current user profile */ }
});

// convex/cases.ts
query("cases.listForUser", {
  args: {},
  returns: v.array(v.object({
    caseId: v.id("cases"),
    slug: v.string(),
    title: v.string(),
    status: v.union(v.literal("not_started"), v.literal("in_progress"), v.literal("solved")),
  })),
  handler: async (ctx) => { /* published cases + user progress */ }
});

mutation("cases.start", {
  args: { caseSlug: v.string() },
  returns: v.object({ caseId: v.id("cases"), currentObjectiveId: v.id("objectives") }),
  handler: async (ctx, args) => { /* create/update caseProgress */ }
});

query("cases.getBySlug", {
  args: { caseSlug: v.string() },
  returns: v.object({
    caseId: v.id("cases"),
    title: v.string(),
    synopsis: v.string(),
    currentObjectiveId: v.optional(v.id("objectives")),
  }),
  handler: async (ctx, args) => { /* ... */ }
});

// convex/evidence.ts
query("evidence.listForCase", {
  args: { caseId: v.id("cases"), objectiveId: v.optional(v.id("objectives")) },
  returns: v.array(v.object({
    id: v.id("evidenceItems"),
    slug: v.string(),
    title: v.string(),
    evidenceType: v.union(v.literal("document"), v.literal("transcript"), v.literal("photo")),
    bodyMarkdown: v.optional(v.string()),
    fileUrl: v.optional(v.string()),
  })),
  handler: async (ctx, args) => { /* filtered by unlock state */ }
});

// convex/objectives.ts
query("objectives.getCurrent", {
  args: { caseId: v.id("cases") },
  returns: v.object({
    objectiveId: v.id("objectives"),
    title: v.string(),
    prompt: v.string(),
    order: v.number(),
  }),
  handler: async (ctx, args) => { /* ... */ }
});

mutation("objectives.submit", {
  args: { caseId: v.id("cases"), objectiveId: v.id("objectives"), answer: v.string() },
  returns: v.object({
    isCorrect: v.boolean(),
    nextObjectiveId: v.optional(v.id("objectives")),
    directorUpdateMarkdown: v.optional(v.string()),
    caseSolved: v.boolean(),
  }),
  handler: async (ctx, args) => { /* idempotent submit + unlock logic */ }
});

// convex/subscriptions.ts
query("subscriptions.getEntitlement", {
  args: {},
  returns: v.object({ hasActiveSubscription: v.boolean(), plan: v.optional(v.string()) }),
  handler: async (ctx) => { /* ... */ }
});

mutation("subscriptions.createCheckout", {
  args: { plan: v.union(v.literal("monthly"), v.literal("annual")), returnUrl: v.string() },
  returns: v.object({ checkoutUrl: v.string() }),
  handler: async (ctx, args) => { /* create Polar checkout session */ }
});

// convex/webhooks.ts
action("webhooks.handlePolar", {
  args: { rawBody: v.string(), signature: v.string() },
  returns: v.object({ ok: v.boolean() }),
  handler: async (ctx, args) => { /* verify signature, upsert subscription */ }
});
```

## 5. User Stories

### Epic: Onboarding and Identity
**US-001: Create investigator profile**
As Maya, I want an immersive signup so that I feel like I joined a real agency.

Acceptance Criteria:
- [ ] Given I am unauthenticated, when I complete sign-in, then I am redirected to onboarding.
- [ ] Given I submit display name and alias, when valid, then my profile is saved and dashboard loads.
- [ ] Edge case: duplicate alias attempt -> inline validation asks for a different alias.

### Epic: Case Discovery and Progression
**US-002: Choose and start a case**
As Maya, I want to browse available cases and start one quickly so that I can play immediately.

Acceptance Criteria:
- [ ] Given I have an active subscription, when I open dashboard, then available cases display with progress status.
- [ ] Given I start a case, when successful, then briefing and first objective appear.
- [ ] Edge case: no subscription -> paywall modal appears with checkout CTA.

**US-003: Resume active case**
As Maya, I want to resume where I left off so that short sessions still feel coherent.

Acceptance Criteria:
- [ ] Given an in-progress case, when I open dashboard, then resume CTA navigates to current objective.
- [ ] Given objective state changed, when page loads, then latest unlocked evidence is visible.
- [ ] Edge case: objective deleted/unpublished -> user sees fallback message and support contact.

### Epic: Investigation Loop
**US-004: Review evidence assets**
As Maya, I want to inspect documents, transcripts, and photos so that I can infer conclusions.

Acceptance Criteria:
- [ ] Given evidence list exists, when I open an item, then content is readable on desktop and mobile web.
- [ ] Given photo evidence, when I zoom, then image remains clear and pannable.
- [ ] Edge case: missing file -> render unavailable state without crashing page.

**US-005: Submit objective conclusion**
As Maya, I want to submit objective answers so that I can progress the case.

Acceptance Criteria:
- [ ] Given a valid answer, when submitted, then completion state and director update appear.
- [ ] Given invalid answer, when submitted, then feedback prompts another attempt without losing context.
- [ ] Edge case: duplicate submit from network retry -> only one completion is recorded.

### Epic: Resolution and Billing
**US-006: Resolve final case**
As Maya, I want a satisfying debrief when I solve the case so that completion feels earned.

Acceptance Criteria:
- [ ] Given final objective is completed, when I open resolution, then final narrative and outcome summary are shown.
- [ ] Given case is solved, when I return to dashboard, then case status is solved.
- [ ] Edge case: unresolved objectives remain -> resolution route blocks with guidance.

**US-007: Subscribe for full access**
As Maya, I want an easy checkout flow so that I can continue to more cases.

Acceptance Criteria:
- [ ] Given locked content, when I click subscribe, then Polar checkout opens for selected plan.
- [ ] Given successful payment webhook, when I return, then entitlement updates within one refresh.
- [ ] Edge case: payment fails -> clear retry path and no entitlement granted.

## 6. Functional Requirements

**FR-001: Investigator onboarding flow**
Priority: P0
Description: Implement authenticated onboarding with profile capture and investigator alias.
Acceptance Criteria:
- Profile fields validated client/server side.
- Onboarding completion writes `users` record and redirects to `/dashboard`.
Related Stories: US-001

**FR-002: Case library dashboard**
Priority: P0
Description: List all published cases with per-user progress status and start/resume actions.
Acceptance Criteria:
- Dashboard loads in <=2s p75 on standard broadband.
- Case status badge reflects `caseProgress` state.
Related Stories: US-002, US-003

**FR-003: Case briefing screen**
Priority: P0
Description: Render narrative briefing and objective list for selected case.
Acceptance Criteria:
- Briefing content is scrollable and typographically structured.
- Only unlocked objectives are interactable.
Related Stories: US-002

**FR-004: Evidence viewer**
Priority: P0
Description: Support document, transcript, and photo evidence rendering with metadata.
Acceptance Criteria:
- Files load with skeleton state and fallback error state.
- Evidence ordering follows `sortOrder`.
Related Stories: US-004

**FR-005: Objective submission engine**
Priority: P0
Description: Accept answer submissions, evaluate correctness, unlock director updates/next objective.
Acceptance Criteria:
- Submission mutation is idempotent.
- Incorrect answers return actionable but non-spoiler feedback.
Related Stories: US-005

**FR-006: Case resolution flow**
Priority: P0
Description: Provide final submission and narrative debrief once objectives complete.
Acceptance Criteria:
- Resolution route inaccessible before final objective completion.
- Solved case state persists.
Related Stories: US-006

**FR-007: Subscription entitlement gating**
Priority: P0
Description: Gate premium case access based on active Polar-backed subscription state.
Acceptance Criteria:
- Locked routes show paywall with checkout CTA.
- Entitlement updates from webhook events only.
Related Stories: US-007

**FR-008: Billing management page**
Priority: P1
Description: Account page showing plan, renewal status, and manage billing link.
Acceptance Criteria:
- Current plan and renewal date shown from `subscriptions` data.
- Manage billing action routes to Polar customer portal.
Related Stories: US-007

**FR-009: Investigator notes panel**
Priority: P1
Description: Allow users to maintain per-case private notes.
Acceptance Criteria:
- Notes autosave with debounce.
- Notes persist across sessions.
Related Stories: US-004, US-005

**FR-010: Hint system (lightweight)**
Priority: P2
Description: Optional progressive hints per objective.
Acceptance Criteria:
- Hint reveal has two levels with spoiler-safe gating.
- Hint usage is tracked for analytics.
Related Stories: US-005

## 7. Non-Functional Requirements

### Performance
- Dashboard LCP <= 2.0s p75 on desktop broadband.
- Evidence list query response <= 200ms p95.
- Objective submit mutation <= 500ms p95.
- Initial JS for dashboard route <= 250KB gzipped.

### Security
- All writes require authenticated identity.
- Polar webhook requests require signature verification before processing.
- Server-side validation on every mutation via Convex validators.
- Session invalidation on logout within one request cycle.

### Accessibility
- WCAG 2.1 AA for onboarding, dashboard, case, and billing routes.
- Full keyboard navigation for all actionable controls.
- Minimum contrast ratio 4.5:1 for body text.
- Focus states visible and consistent across components.

### Scalability
- Support 1,000 monthly active users without architecture changes.
- Support 100 concurrent objective submissions without data corruption.
- Case content fetch patterns should avoid N+1 query patterns.

### Reliability
- 99.5% target uptime for MVP services.
- Graceful fallback states on Convex or Polar outage.
- Critical user progress writes retried once with idempotent keys.

## 8. UI/UX Requirements

### Screen: Marketing Landing
Route: /
Purpose: Explain value, capture interest, direct to signup/waitlist.
Layout: Hero, proof/value section, how-it-works, pricing preview, CTA footer.

States:
- **Empty:** N/A
- **Loading:** static SSR content + deferred dynamic widgets
- **Populated:** all marketing blocks visible with CTA buttons
- **Error:** fallback CTA block if dynamic pricing widget fails

Key Interactions:
- Click CTA -> sign-in route.
- Click pricing plan -> checkout or account flow depending auth state.

Components Used: `HeroSection`, `ValueGrid`, `PlanCard`, `PrimaryButton`

### Screen: Onboarding
Route: /onboarding
Purpose: Convert new auth user into active investigator profile.
Layout: Centered form with atmospheric header and progress cue.

States:
- **Empty:** blank form defaults
- **Loading:** submit button loading state
- **Populated:** form fields with validation
- **Error:** inline field errors + global retry message

Key Interactions:
- Submit profile -> mutation call -> redirect.
- Edit alias -> uniqueness validation hint.

Components Used: `FormCard`, `TextInput`, `AliasInput`, `SubmitButton`

### Screen: Dashboard
Route: /dashboard
Purpose: Case library and progress hub.
Layout: Header + filter row + case cards grid.

States:
- **Empty:** no published cases message
- **Loading:** skeleton case cards
- **Populated:** cards with status chips and start/resume CTA
- **Error:** retry panel with support link

Key Interactions:
- Start case -> `cases.start` mutation.
- Resume case -> navigate to current objective route.

Components Used: `CaseCard`, `StatusBadge`, `PrimaryButton`, `EmptyState`

### Screen: Case Investigation
Route: /case/[caseSlug]
Purpose: Briefing, current objective, and evidence review.
Layout: Two-column desktop (objective + evidence), stacked mobile.

States:
- **Empty:** no unlocked evidence placeholder
- **Loading:** objective and evidence skeletons
- **Populated:** objective prompt + evidence tabs/cards
- **Error:** objective fetch failed panel

Key Interactions:
- Open evidence item -> detail panel.
- Submit objective answer -> unlock update modal.

Components Used: `ObjectivePanel`, `EvidenceList`, `EvidenceViewer`, `SubmissionForm`

### Screen: Resolution
Route: /resolution/[caseSlug]
Purpose: Present final solve outcome and debrief narrative.
Layout: Story panel + summary metadata + next-case CTA.

States:
- **Empty:** unresolved case warning
- **Loading:** debrief skeleton
- **Populated:** final narrative and solved status
- **Error:** unavailable debrief fallback

Key Interactions:
- View next case CTA -> dashboard deep-link.
- Share solved status copy link.

Components Used: `DebriefCard`, `OutcomeBadge`, `PrimaryButton`

### Screen: Billing
Route: /account/billing
Purpose: Display plan status and manage subscription.
Layout: Account sidebar + billing card.

States:
- **Empty:** no active plan message with subscribe CTA
- **Loading:** billing skeleton card
- **Populated:** current plan, renewal date, manage link
- **Error:** billing sync issue message

Key Interactions:
- Subscribe button -> create checkout session.
- Manage billing -> redirect to Polar portal.

Components Used: `BillingCard`, `PlanBadge`, `PrimaryButton`, `SecondaryButton`

## 9. Design System

### Color Tokens
```css
:root {
  --color-primary: #7B1E28;
  --color-primary-hover: #651821;
  --color-secondary: #B89A62;
  --color-background: #111318;
  --color-surface: #1C2027;
  --color-surface-alt: #252B35;
  --color-text: #F4F1EB;
  --color-text-muted: #B5B0A6;
  --color-border: #3A414E;
  --color-success: #3F8F68;
  --color-warning: #C58C2B;
  --color-error: #B54545;
  --color-info: #5D83C2;
}
```

### Typography Tokens
```css
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=IBM+Plex+Mono:wght@400;500&family=Source+Sans+3:wght@400;500;600&display=swap');

:root {
  --font-heading: 'Cormorant Garamond', serif;
  --font-body: 'Source Sans 3', sans-serif;
  --font-mono: 'IBM Plex Mono', monospace;
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.125rem;
  --text-xl: 1.25rem;
  --text-2xl: 1.5rem;
  --text-3xl: 1.875rem;
}
```

### Spacing Tokens
```css
:root {
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-10: 2.5rem;
  --space-12: 3rem;
  --space-16: 4rem;
  --radius-sm: 0.5rem;
  --radius-md: 0.625rem;
  --radius-lg: 0.75rem;
}
```

### Component Specifications
- **Button:** variants `primary`, `secondary`, `ghost`; sizes `sm`, `md`, `lg`; disabled state reduces opacity to 0.5 with no hover transition.
- **Input:** label required by default, helper/error message slots, `8px` radius, `1px` border using `--color-border`.
- **Card:** `10px` radius, subtle border, optional header/footer slots.
- **Modal:** max width `640px`, focus trap required, close button keyboard accessible.
- **StatusBadge:** variants for objective and subscription states, all text uppercase `0.75rem`.

### Tailwind Configuration
```typescript
// tailwind.config.ts
theme: {
  extend: {
    colors: {
      ashfall: {
        primary: "var(--color-primary)",
        "primary-hover": "var(--color-primary-hover)",
        secondary: "var(--color-secondary)",
        bg: "var(--color-background)",
        surface: "var(--color-surface)",
        "surface-alt": "var(--color-surface-alt)",
        text: "var(--color-text)",
        "text-muted": "var(--color-text-muted)",
        border: "var(--color-border)",
        success: "var(--color-success)",
        warning: "var(--color-warning)",
        error: "var(--color-error)",
        info: "var(--color-info)",
      },
    },
    fontFamily: {
      heading: ["var(--font-heading)"],
      body: ["var(--font-body)"],
      mono: ["var(--font-mono)"],
    },
    spacing: {
      1: "var(--space-1)",
      2: "var(--space-2)",
      3: "var(--space-3)",
      4: "var(--space-4)",
      5: "var(--space-5)",
      6: "var(--space-6)",
      8: "var(--space-8)",
      10: "var(--space-10)",
      12: "var(--space-12)",
      16: "var(--space-16)",
    },
    borderRadius: {
      sm: "var(--radius-sm)",
      md: "var(--radius-md)",
      lg: "var(--radius-lg)",
    },
  },
}
```

## 10. Auth Implementation

### Auth Flow
1. User lands on marketing page and chooses sign-in.
2. Convex Auth provider handles credential/social auth.
3. On first session, app checks `users.me`; if null, redirect to onboarding.
4. Onboarding submission creates `users` row linked to auth identity.
5. Subsequent sessions go directly to dashboard.

### Provider Configuration
- Install packages: `convex`, `@convex-dev/auth`.
- Configure `convex/auth.config.ts` with selected providers.
- Add auth callbacks in Next.js middleware to enforce protected routes.

Example server helper:
```typescript
// convex/lib/auth.ts
export async function requireUser(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("UNAUTHORIZED");
  const user = await ctx.db
    .query("users")
    .withIndex("by_authUserId", q => q.eq("authUserId", identity.subject))
    .unique();
  if (!user) throw new Error("ONBOARDING_REQUIRED");
  return user;
}
```

### Protected Routes
Protect these routes: `/dashboard`, `/case/*`, `/resolution/*`, `/account/*`. Marketing routes remain public.

### User Session Management
- Use server components for auth gate checks where possible.
- Use client hooks for reactive profile/entitlement display only.
- On auth expiry, redirect to sign-in with return URL.

### Role-Based Access
MVP roles:
- `member` (default): normal investigator capabilities.
- `admin`: case content management (internal only, hidden from public UI).

## 11. Payment Integration

### Payment Flow
1. User hits locked case or billing CTA.
2. Frontend calls `subscriptions.createCheckout(plan, returnUrl)`.
3. Backend creates Polar checkout session and returns checkout URL.
4. User completes checkout on Polar-hosted page.
5. Polar webhook updates subscription row.
6. User returns to app; entitlement query unlocks premium content.

### Provider Setup
- Create products in Polar dashboard: `ashfall-monthly`, `ashfall-annual`.
- Store IDs in environment config (`POLAR_PRODUCT_MONTHLY_ID`, `POLAR_PRODUCT_ANNUAL_ID`).
- Use Polar SDK or direct API from Convex action for checkout creation.

### Pricing Model Implementation
- Monthly and annual subscription plans.
- Free marketing access only; gameplay beyond teaser objective requires active plan.
- Entitlement check runs server-side before returning premium case content.

### Webhook Handling
- Endpoint: `POST /api/polar/webhook` -> forwards payload to `webhooks.handlePolar` action.
- Verify signature with `POLAR_WEBHOOK_SECRET`.
- Handle events: `subscription.created`, `subscription.updated`, `subscription.canceled`, `checkout.completed`.
- Webhook processing must be idempotent by event ID.

### Subscription Management
- Billing page shows plan/status/renewal date.
- "Manage billing" opens Polar customer portal URL.
- If status is `past_due` or `canceled`, premium access revokes after period end.

## 12. Edge Cases & Error Handling

### Feature: Onboarding
| Scenario | Expected Behavior | Priority |
|---|---|---|
| Auth provider callback fails | Show retry with preserved return URL | P0 |
| Alias validation timeout | Optimistic submit with server-side fallback validation | P1 |
| Duplicate email record | Merge by auth user ID and log warning | P0 |

### Feature: Case Progression
| Scenario | Expected Behavior | Priority |
|---|---|---|
| Network drop during objective submit | Show retry state; prevent duplicate progression with idempotency key | P0 |
| Current objective missing | Fallback to latest incomplete objective and notify support channel | P1 |
| Concurrent tab submits | First successful submit wins; later submit returns no-op success | P0 |

### Feature: Evidence Viewer
| Scenario | Expected Behavior | Priority |
|---|---|---|
| File missing from storage | Show unavailable state with narrative-safe message | P0 |
| Unsupported file type | Render metadata-only card and skip inline preview | P1 |
| Large image load delay | Show skeleton and progressive image rendering | P1 |

### Feature: Payments
| Scenario | Expected Behavior | Priority |
|---|---|---|
| Checkout canceled by user | Return to billing page with non-blocking prompt | P1 |
| Webhook signature invalid | Reject event and log security alert | P0 |
| Payment succeeds but webhook delayed | Show pending entitlement status and auto-refresh every 10s for 1 minute | P1 |

## 13. Dependencies & Integrations

### Core Dependencies
```json
{
  "next": "latest",
  "react": "latest",
  "react-dom": "latest",
  "convex": "latest",
  "@convex-dev/auth": "latest",
  "zod": "latest",
  "react-hook-form": "latest",
  "@hookform/resolvers": "latest",
  "clsx": "latest",
  "tailwind-merge": "latest",
  "lucide-react": "latest",
  "posthog-js": "latest",
  "posthog-node": "latest",
  "@polar-sh/sdk": "latest"
}
```

### Development Dependencies
```json
{
  "typescript": "latest",
  "eslint": "latest",
  "eslint-config-next": "latest",
  "prettier": "latest",
  "tailwindcss": "latest",
  "postcss": "latest",
  "autoprefixer": "latest",
  "vitest": "latest",
  "@testing-library/react": "latest",
  "@testing-library/jest-dom": "latest",
  "playwright": "latest"
}
```

### Third-Party Services
- **Convex Cloud:** backend/database/auth hosting; requires deployment URL and auth config.
- **Polar:** subscription checkout and billing portal; requires API token, webhook secret, product IDs.
- **Vercel:** web hosting and preview deploys.
- **PostHog:** analytics for acquisition, activation, and retention instrumentation.

## 14. Out of Scope
- Real-time multiplayer collaboration: deferred until single-user retention is validated.
- Native iOS/Android apps: deferred until web metrics justify expansion.
- User-generated case creation tools: deferred until content model stabilizes.
- Cinematic video/voice acting pipeline: deferred to avoid content production bottlenecks.
- Social graph features (friends/clans/leaderboards): deferred until core loop retention is proven.

## 15. Open Questions
1. **Should the first objective be free as a teaser or should all case content require subscription?**
   - Options: free teaser objective, limited free case, no free gameplay.
   - Tradeoff: teaser improves conversion funnel learning; full paywall may improve immediate revenue.
   - Recommended default: free teaser objective + paywall at second objective.

2. **What answer-evaluation strategy should be used for objective submissions?**
   - Options: exact match, alias dictionary, semantic scoring.
   - Tradeoff: exact match is simpler but fragile; semantic scoring is flexible but higher complexity.
   - Recommended default: normalized alias dictionary with curated accepted variants.

3. **How strict should subscription grace periods be after payment failure?**
   - Options: immediate lock, 3-day grace, 7-day grace.
   - Tradeoff: strict lock maximizes revenue protection; grace reduces churn from billing hiccups.
   - Recommended default: 3-day grace.

4. **Should notes be part of MVP P0 or remain P1?**
   - Options: launch with notes, defer notes.
   - Tradeoff: notes support deduction quality but add extra UI and sync testing.
   - Recommended default: keep notes as P1 unless playtests show high need.
