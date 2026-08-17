# Spec: Valoric v1 — Sellable B2B Product

> **Timeline:** Weekend hackathon (~16 hours)
> **Goal:** Transform the working prototype into a sellable B2B product with accounts, persistence, subscriptions, deployment, and email.

---

## 1. Objective

**What:** Add the minimum infrastructure to make Valoric a product B2B teams will pay for.

**Who:** Small B2B SaaS teams, indie hackers, and marketing leads who need landing pages fast.

**Success looks like:**
- A stranger can sign up, pay $19, generate a page, deploy it to a real URL, and get a receipt — all without human intervention.
- A team lead can subscribe to the $199/mo plan, invite a teammate, and share generated pages.
- The system persists data across restarts. No work is lost.

**Current state:** Working prototype. Generation pipeline is real (LLM → gates → signed HTML). Missing: accounts, persistence, subscriptions, deployment, email.

---

## 2. Scope Decisions

### IN SCOPE (weekend build)

| Feature | Why |
|---------|-----|
| Email/password auth | Required for accounts. Magic link is nice-to-have but adds email infra complexity first. |
| SQLite + Drizzle ORM | Zero ops, file-based, persists across restarts. Swap to Postgres later without changing app code. |
| Stripe subscriptions (recurring) | $199/mo "Pro" plan. One-time $19 stays as credit pack. |
| Deploy to subdomain | Each generated page gets a real URL: `{slug}.valoric.app`. Serve from Next.js dynamic route. |
| Transactional email (Resend) | Payment receipts, welcome email, password reset. |
| Team seats (basic) | Pro plan includes 3 seats. Invite by email. |
| Usage metering | Track generations per month. Soft limit with friendly upsell. |

### OUT SCOPE (post-weekend)

| Feature | Why |
|---------|-----|
| SSO / SAML | Enterprise asks for this. Not weekend-1. |
| Custom domains | Complex DNS. Ship subdomain first. |
| Advanced analytics | Track later. Ship generation first. |
| White-label | Needs multi-tenant theming. Later. |
| API access | Needs rate limiting, API keys. Later. |
| Brand customization | Nice-to-have. Not blocking purchase. |
| Collaborative editing | Real-time is hard. Ship download-first. |

---

## 3. Tech Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Framework | Next.js 16 (App Router) | Already using it. |
| Language | Strict TypeScript | Already using it. |
| Database | SQLite (better-sqlite3) | Zero config, file-based, fast enough for 1000 apps. |
| ORM | Drizzle | Type-safe, migrations, swappable to Postgres later. |
| Auth | Auth.js (NextAuth v5) | Email/password + session. Mature, Vercel-friendly. |
| Payments | Stripe Billing | Subscriptions + one-time. Already integrated. |
| Email | Resend | 100 emails/day free. Clean React Email components. |
| Testing | Vitest + Testing Library | Already using Vitest. |
| LLM | OpenAI / Cerebras | Already integrated. |
| Styling | Vanilla CSS (existing) | Already using custom CSS. No Tailwind needed. |

---

## 4. Commands

```bash
# Development
npm run dev                    # Next.js dev server (localhost:3000)

# Database
npm run db:push                # Push schema to SQLite (dev only)
npm run db:migrate             # Generate + apply migrations
npm run db:studio              # Drizzle Studio (visual DB editor)

# Build & verify
npm run build                  # Production build
npm run typecheck              # tsc --noEmit
npm run lint                   # eslint
npm run test                   # vitest run
npm run test:watch             # vitest (watch mode)
npm run verify                 # typecheck && lint && test && build

# Stripe (local)
npm run stripe:listen          # stripe listen --forward-to localhost:3000/api/webhook
```

---

## 5. Project Structure

```
valoric-one-page-love/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts    # Auth.js handler
│   │   ├── checkout/route.ts              # Stripe checkout (one-time $19)
│   │   ├── subscribe/route.ts             # Stripe checkout (subscription)
│   │   ├── generate/route.ts              # Paid generation (auth required)
│   │   ├── trial/route.ts                 # Free trial (3 runs, no auth)
│   │   ├── deploy/route.ts                # Deploy to subdomain
│   │   ├── apps/route.ts                  # List user's apps
│   │   ├── apps/[appId]/route.ts          # Get single app
│   │   ├── invite/route.ts                # Team invite (Pro)
│   │   ├── webhook/route.ts               # Stripe webhook
│   │   └── showcase/[slug]/route.ts       # Public page serving
│   ├── (auth)/                            # Auth route group
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── forgot-password/page.tsx
│   ├── (app)/                             # Protected app route group
│   │   ├── dashboard/page.tsx             # User's apps list
│   │   ├── tool/page.tsx                  # Generation studio (moved here)
│   │   ├── settings/page.tsx              # Account & billing
│   │   └── layout.tsx                     # Auth guard + nav shell
│   ├── page.tsx                           # Landing page (public)
│   ├── layout.tsx                         # Root layout
│   └── globals.css
├── lib/
│   ├── db/
│   │   ├── schema.ts                      # Drizzle schema (users, apps, teams, etc.)
│   │   ├── index.ts                       # DB client singleton
│   │   └── migrate.ts                     # Migration runner
│   ├── auth.ts                            # Auth.js config
│   ├── stripe.ts                          # Stripe helpers (updated)
│   ├── email.ts                           # Resend email sender
│   ├── gates.ts                           # Quality gates (existing, unchanged)
│   ├── crypto.ts                          # Ed25519 signing (existing, unchanged)
│   ├── golem-prompt.ts                    # LLM prompt builder (existing, unchanged)
│   ├── registry.ts                        # Swapped to use Drizzle instead of in-memory
│   ├── tokens.ts                          # Design tokens (existing, unchanged)
│   └── types.ts                           # Branded types (existing, unchanged)
├── emails/
│   ├── welcome.tsx                        # React Email template
│   ├── receipt.tsx                        # Payment receipt
│   └── invite.tsx                         # Team invite
├── drizzle/                               # Generated migrations
├── specs/
│   └── valoric-v1-b2b.md                  # This spec
├── package.json
├── drizzle.config.ts
└── tsconfig.json
```

---

## 6. Data Model

### Entities

```typescript
// ============================================================
// Drizzle Schema — SQLite
// ============================================================

// === Users ===
type User = {
  id: string              // uuid, branded as UserId
  email: string           // unique
  passwordHash: string    // bcrypt
  name: string | null
  emailVerified: boolean
  createdAt: number       // epoch ms
  updatedAt: number       // epoch ms
}

// === Teams (for Pro plan) ===
type Team = {
  id: string              // uuid
  name: string
  ownerId: string         // fk → users.id
  plan: 'free' | 'pro'    // team-level plan
  stripeSubscriptionId: string | null
  seats: number           // default 3 for pro
  createdAt: number
}

// === Team Members ===
type TeamMember = {
  id: string
  teamId: string          // fk → teams.id
  userId: string          // fk → users.id
  role: 'owner' | 'member'
  invitedAt: number
  joinedAt: number | null
}

// === Apps (generated landing pages) ===
type App = {
  id: string              // uuid, branded as AppId
  userId: string          // fk → users.id (creator)
  teamId: string | null  // fk → teams.id (if team-owned)
  slug: string            // unique, for URL: {slug}.valoric.app
  brief: string           // the original brief
  briefHash: string       // sha256(brief)
  irHash: string          // sha256(IR JSON)
  htmlHash: string        // sha256(final HTML)
  signature: string       // Ed25519 signature
  html: string            // the generated HTML
  status: 'draft' | 'deployed' | 'archived'
  deployedUrl: string | null
  createdAt: number
  updatedAt: number
}

// === Usage Metering ===
type Usage = {
  id: string
  userId: string          // fk → users.id
  month: string           // '2026-08' format
  generations: number     // count this month
  deployments: number     // count this month
}
```

### Key Invariants

- One user = one free team (auto-created on signup)
- Pro plan = 1 team with up to 3 seats
- Free users: 3 trial generations total (no reset)
- Pro users: 50 generations/month (soft limit)
- App slugs are globally unique (first-come)
- Deletion is soft (status = 'archived')

---

## 7. API Contracts

### POST /api/auth/register

```typescript
// Request
{ email: string; password: string; name?: string }

// Response 200
{ ok: true; userId: string }

// Response 400
{ error: 'email_required' | 'password_too_short' | 'email_taken' }
```

### POST /api/auth/login
*(handled by Auth.js — no custom route needed)*

### POST /api/checkout (one-time $19)

```typescript
// Request (auth session)
{ }

// Response 200
{ url: string }  // Stripe checkout URL

// Response 401
{ error: 'auth_required' }
```

### POST /api/subscribe (subscription $199/mo)

```typescript
// Request (auth session)
{ }

// Response 200
{ url: string }  // Stripe checkout URL (subscription mode)

// Response 401
{ error: 'auth_required' }
```

### POST /api/generate

```typescript
// Request (auth session required)
{ brief: string }

// Response 200
{
  brief: string
  versions: Array<{
    versionIndex: number
    html: string
    passed: boolean
    failures: Array<{ rule: string; path: string; msg: string }>
    document?: { appId: string; signature: string }
  }>
  summary: { total: number; passed: number; failed: number }
}

// Response 401
{ error: 'auth_required' }

// Response 429
{ error: 'usage_limit_reached'; upgradeUrl: string }

// Response 500
{ error: string }
```

### POST /api/deploy

```typescript
// Request (auth session required)
{ appId: string; slug: string }

// Response 200
{ url: string }  // https://{slug}.valoric.app

// Response 400
{ error: 'slug_taken' | 'slug_invalid' }

// Response 404
{ error: 'app_not_found' }
```

### GET /api/apps

```typescript
// Request (auth session)
// Response 200
{
  apps: Array<{
    id: string
    slug: string
    brief: string
    status: string
    deployedUrl: string | null
    createdAt: number
  }>
}
```

### POST /api/invite

```typescript
// Request (auth session, requires Pro)
{ email: string }

// Response 200
{ ok: true }

// Response 402
{ error: 'pro_required' }

// Response 409
{ error: 'already_member' | 'seats_full' }
```

---

## 8. UI Components & Pages

### Public pages (no auth)

| Page | Route | Notes |
|------|-------|-------|
| Landing | `/` | Existing, unchanged |
| Showcase | `/api/showcase/[slug]` | Existing, unchanged |

### Auth pages

| Page | Route | Notes |
|------|-------|-------|
| Login | `/login` | Email + password form |
| Register | `/register` | Email + password + name |
| Forgot Password | `/forgot-password` | Email input, sends reset link |

### Protected pages (auth required)

| Page | Route | Notes |
|------|-------|-------|
| Dashboard | `/dashboard` | List of user's generated apps |
| Tool/Studio | `/tool` | Generation studio (moved from public) |
| Settings | `/settings` | Account info, billing, team management |

### UI Rules (from frontend-ui-engineering skill)

1. **Every page has loading, error, and empty states** — no blank screens.
2. **All interactive elements are keyboard accessible** — Tab order makes sense.
3. **Forms show validation inline** — not just on submit.
4. **Responsive at 320px, 768px, 1024px, 1440px**.
5. **No AI aesthetic** — use the existing Valoric design system (tokens.ts).
6. **Separation of data and presentation** — container components fetch, presentational components render.

---

## 9. Testing Strategy

### Test levels

| Level | What | Where |
|-------|------|-------|
| Unit | Gates, crypto, prompt builder | `lib/*.test.ts` |
| Integration | API routes with test DB | `app/api/*.test.ts` |
| Component | Forms, cards, lists | `app/**/*.test.tsx` |

### Key test cases

```typescript
// gates.test.ts (existing — keep passing)
gateTokenPurity rejects non-token hex
gateResponsive rejects pages without @media
gateDepth rejects pages with < 3 sections
gateContent rejects placeholder text
gateCTA rejects pages without CTA

// auth.test.ts (new)
register creates user with hashed password
login returns session cookie
protected route rejects unauthenticated requests

// api/generate.test.ts (new)
returns 401 without session
returns 429 after usage limit
returns versions with valid HTML on success

// api/deploy.test.ts (new)
assigns slug to app
rejects duplicate slug
serves HTML at /api/showcase/{slug}

// email.test.ts (new) — mock Resend
welcome email sends on register
receipt email sends on payment
```

### Coverage expectation

- Gates: 100% (already tested, keep it)
- Auth flows: 90%+
- API routes: 80%+
- UI components: 70%+

---

## 10. Boundaries

### Always do

- Run `npm run verify` before every commit
- Use branded types for all IDs (AppId, UserId, etc.)
- Validate inputs at API boundary (zod)
- Hash passwords with bcrypt (never store plaintext)
- Sign every generated HTML (existing behavior)
- Handle errors explicitly — no silent catches
- Keep database queries in `lib/db/` — never in components

### Ask first

- Adding new dependencies (beyond spec)
- Changing the data model (beyond spec)
- Modifying the gates (they're the moat)
- Changing the LLM provider or model
- Deploying to production

### Never do

- Commit secrets (.env.local)
- Log passwords or tokens
- Skip email verification for auth flows (use Auth.js built-in)
- Delete data without soft-delete
- Bypass the gates for any reason
- Touch code outside the task scope
- Remove existing passing tests

---

## 11. Success Criteria

The weekend build is complete when:

- [ ] A new user can register at `/login` and get a session
- [ ] A logged-in user can pay $19 via Stripe and get 6 generations
- [ ] A logged-in user can subscribe to Pro ($199/mo) via Stripe
- [ ] After payment, a receipt email arrives (Resend)
- [ ] Generated pages persist in SQLite and survive server restart
- [ ] A user can deploy a page and see it live at `{slug}.valoric.app`
- [ ] A user can see all their past generations at `/dashboard`
- [ ] A Pro user can invite a teammate by email
- [ ] Usage limits are enforced (3 free, 50/mo pro)
- [ ] All existing gate tests still pass
- [ ] `npm run verify` passes cleanly (typecheck + lint + test + build)
- [ ] Landing page (`/`) still works and showcases real generated pages

---

## 12. Implementation Phases (Vertical Slices)

> Each phase is a complete, testable increment. Commit after each. Never leave the build broken.

### Phase 0: Foundation (2 hours)

**Goal:** Database + auth infrastructure

- [ ] Install: `drizzle-orm`, `better-sqlite3`, `drizzle-kit`, `next-auth@beta`, `bcryptjs`, `resend`, `zod`
- [ ] Create `lib/db/schema.ts` with all entities
- [ ] Create `lib/db/index.ts` (singleton DB client)
- [ ] Create `drizzle.config.ts`
- [ ] Run `npm run db:push` — verify tables exist
- [ ] Configure Auth.js (email/password, session strategy)
- [ ] Create `/api/auth/[...nextauth]/route.ts`
- [ ] Create `(auth)/login/page.tsx`
- [ ] Create `(auth)/register/page.tsx`
- [ ] Create `(app)/layout.tsx` (auth guard — redirect to /login if no session)
- [ ] Verify: can register, login, access protected page

### Phase 1: Persistence (2 hours)

**Goal:** Generated pages survive restarts

- [ ] Replace in-memory registry with Drizzle-backed registry
- [ ] Update `/api/generate` to require auth, save to DB
- [ ] Add usage counting (increment on each generation)
- [ ] Add usage limit enforcement (3 free, 50 pro)
- [ ] Create `/api/apps` endpoint (list user's apps)
- [ ] Create `/api/apps/[appId]` endpoint (get single app)
- [ ] Create `/dashboard/page.tsx` (list apps)
- [ ] Verify: generate → see in dashboard → restart → still there

### Phase 2: Subscriptions (3 hours)

**Goal:** Recurring $199/mo Pro plan

- [ ] Update Stripe config for subscription mode
- [ ] Create `/api/subscribe/route.ts`
- [ ] Update webhook handler for `customer.subscription.created/deleted`
- [ ] Update webhook handler for `checkout.session.completed` (set team plan)
- [ ] Add plan field to session (via Auth.js callbacks)
- [ ] Gate Pro features behind plan check (invite, higher limits)
- [ ] Create `/settings/page.tsx` (show plan, manage billing)
- [ ] Verify: subscribe → webhook fires → plan upgrades → limits increase

### Phase 3: Deployment (2 hours)

**Goal:** Real URLs for generated pages

- [ ] Create `/api/deploy/route.ts` (assign slug, mark deployed)
- [ ] Update `/api/showcase/[slug]/route.ts` to serve from DB (not just static files)
- [ ] Add slug validation (alphanumeric + hyphens, 3-64 chars)
- [ ] Add duplicate slug detection
- [ ] Update tool page UI: add "Deploy" button per version
- [ ] Add slug input field in deploy flow
- [ ] Verify: generate → deploy with slug → visit URL → see page

### Phase 4: Email (1 hour)

**Goal:** Transactional emails

- [ ] Install Resend, create `lib/email.ts`
- [ ] Create `emails/welcome.tsx` (React Email template)
- [ ] Create `emails/receipt.tsx` (payment confirmation)
- [ ] Create `emails/invite.tsx` (team invite)
- [ ] Send welcome on registration
- [ ] Send receipt on payment
- [ ] Send invite on team invite
- [ ] Verify: register → check email inbox → welcome received

### Phase 5: Polish (2 hours)

**Goal:** Production-ready UX

- [ ] Add loading states to all async actions (skeleton, not spinner)
- [ ] Add error states with retry options
- [ ] Add empty states (dashboard with no apps, etc.)
- [ ] Add success confirmations (toast or inline)
- [ ] Move `/tool` inside `(app)` route group (auth required for 6 dirs)
- [ ] Keep `/api/trial` public (3 free dirs without account)
- [ ] Update landing page CTAs to point to `/register`
- [ ] Add proper meta tags to all pages
- [ ] Accessibility audit: keyboard nav, ARIA labels, focus management
- [ ] Run full `npm run verify` — fix any failures

### Phase 6: Legal & Launch Prep (1 hour)

**Goal:** Can legally sell

- [ ] Create `/terms` page (generate from template)
- [ ] Create `/privacy` page (generate from template)
- [ ] Link to ToS/Privacy in registration flow
- [ ] Add ToS acceptance checkbox on register
- [ ] Verify: can complete registration with ToS check

---

## 13. Open Questions

| Question | Default if unanswered |
|----------|----------------------|
| Resend API key available? | Use Resend test mode (emails logged, not sent) |
| Custom domain (valoric.app) configured? | Use `localhost:3000` + slug path for dev |
| Stripe live or test mode? | Test mode (use sk_test_ key) |
| Existing users in DB? | No migration needed — fresh start |
| SQLite file location | `./data/valoric.db` (gitignored) |

---

## 14. Risks

| Risk | Mitigation |
|------|------------|
| Auth.js v5 is beta | Use stable configuration patterns, avoid experimental APIs |
| SQLite concurrent writes | Accept the limitation. Single-process Next.js is fine for v1. |
| Stripe webhook timing | Idempotent webhook handlers. Check event type before acting. |
| Email deliverability | Use Resend's default domain initially, verify domain later. |
| LLM cost blowout | Usage limits enforced at API layer. No generation without check. |
| Scope creep | Phases are sequential. Don't parallelize. Finish one, then next. |

---

## 15. Post-Weekend Roadmap

Not for this build, but what comes next:

1. **Custom domains** — users bring their own domain
2. **Analytics** — page views, clicks, conversions
3. **A/B testing** — compare generated variants
4. **API access** — programmatic generation for power users
5. **Team workspaces** — shared asset library, brand kits
6. **White-label** — remove Valoric branding for agencies
7. **Postgres migration** — when SQLite bottlenecks
8. **SSO/SAML** — enterprise deals

---

*Spec complete. Implementation starts in the next session.*
