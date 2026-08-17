## 1. Dependencies & Config

- [ ] 1.1 Add dependencies: `drizzle-orm`, `better-sqlite3`, `drizzle-kit`, `next-auth@beta`, `bcryptjs`, `resend`, `react-email`, `zod`
- [ ] 1.2 Update `.env.example` with all required keys (DATABASE_URL, NEXTAUTH_SECRET, STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY, STRIPE_WEBHOOK_SECRET, RESEND_API_KEY, RESEND_FROM)
- [ ] 1.3 Add `.gitignore` entries for `data/`, `*.db`, `*.db-journal`

## 2. Database & Persistence

- [ ] 2.1 Create Drizzle schema: users, teams, teamMembers, apps, usage tables
- [ ] 2.2 Configure `drizzle.config.ts` for SQLite
- [ ] 2.3 Add npm scripts: `db:generate`, `db:migrate`, `db:studio`
- [ ] 2.4 Create database connection module (`lib/db.ts`)
- [ ] 2.5 Implement Drizzle-backed Registry implementing existing interface (`lib/registry.ts`)
- [ ] 2.6 Run initial migration

## 3. Authentication

- [ ] 3.1 Configure Auth.js v5 with credentials provider (`lib/auth.ts`)
- [ ] 3.2 Create password hashing utility with bcrypt
- [ ] 3.3 Create `/register` page (email, password, submit)
- [ ] 3.4 Create `/login` page (email, password, submit)
- [ ] 3.5 Create `/forgot-password` page (email submit)
- [ ] 3.6 Add auth middleware for protected routes (`middleware.ts`)
- [ ] 3.7 Add session provider wrapper (`app/providers.tsx`)

## 4. Subscriptions & Billing

- [ ] 4.1 Create Stripe client wrapper (`lib/stripe.ts`)
- [ ] 4.2 Create `/api/subscribe` route (creates Checkout session)
- [ ] 4.3 Create `/api/webhook` route (handles subscription lifecycle)
- [ ] 4.4 Implement idempotent webhook processing
- [ ] 4.5 Create `/api/portal` route (Stripe Customer Portal redirect)
- [ ] 4.6 Add usage tracking middleware (counts generations per user/month)
- [ ] 4.7 Add usage limit enforcement in `/api/generate`

## 5. Generation Pipeline (Modified)

- [ ] 5.1 Add auth check to `/api/generate` (401 if unauthenticated)
- [ ] 5.2 Add usage limit check before generation (429 if exceeded)
- [ ] 5.3 Save generated apps to database with user/team linkage
- [ ] 5.4 Keep `/api/trial` public with 3-run cap (localStorage tracked)

## 6. Deployment

- [ ] 6.1 Create slug validation utility (regex: `^[a-z0-9-]{3,64}$`)
- [ ] 6.2 Create `/api/deploy` route (validates slug, marks app deployed)
- [ ] 6.3 Create `app/api/showcase/[slug]/route.ts` (serves deployed HTML)
- [ ] 6.4 Add duplicate slug detection

## 7. Email

- [ ] 7.1 Create Resend client wrapper (`lib/email.ts`)
- [ ] 7.2 Create React Email welcome template
- [ ] 7.3 Create React Email receipt template
- [ ] 7.4 Create React Email invite template
- [ ] 7.5 Trigger welcome email on registration
- [ ] 7.6 Trigger receipt email on payment (webhook)
- [ ] 7.7 Trigger invite email on team invite

## 8. Dashboard & Settings UI

- [ ] 8.1 Create `/dashboard` page (app list, empty state)
- [ ] 8.2 Create `/settings` page (account info, plan display)
- [ ] 8.3 Add "Manage billing" button linking to Stripe Portal
- [ ] 8.4 Create `/settings#team` section (members list, invite form)
- [ ] 8.5 Move `/tool` inside auth route group (update imports)
- [ ] 8.6 Add authenticated user menu (avatar, logout)

## 9. Legal & Compliance

- [ ] 9.1 Create `/terms` page
- [ ] 9.2 Create `/privacy` page

## 10. Testing & Validation

- [ ] 10.1 Write auth flow tests (register, login, protected route)
- [ ] 10.2 Write subscription flow tests (checkout, webhook, plan upgrade)
- [ ] 10.3 Write deployment tests (slug validation, showcase serving)
- [ ] 10.4 Write generation pipeline tests (auth required, usage limits)
- [ ] 10.5 Manual end-to-end test: register → subscribe → generate → deploy → receipt
