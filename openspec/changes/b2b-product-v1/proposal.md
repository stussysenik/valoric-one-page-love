## Why

Valoric has a working AI generation pipeline (brief → 6 quality-gated landing pages → signed HTML) but lacks the infrastructure to sell. B2B buyers need accounts, persistence, subscriptions, deployment, and receipts — none of which exist. This change adds the minimum viable product layer so a stranger can sign up, pay, generate, deploy, and get a receipt without human intervention.

## What Changes

- **Auth**: Email/password registration and login via Auth.js (NextAuth v5). Session-based. Protected routes redirect to login.
- **Persistence**: Replace in-memory registry with SQLite + Drizzle ORM. All generated apps, users, teams, and usage records survive restarts.
- **Subscriptions**: Add Stripe Billing for a recurring $199/mo "Pro" plan. Existing one-time $19 stays as a credit pack. Webhook handles subscription lifecycle.
- **Deployment**: Each generated page gets a real URL (`{slug}.valoric.app`) served from a dynamic Next.js route reading from the database.
- **Email**: Transactional emails via Resend — welcome on registration, receipt on payment, invite on team addition.
- **Dashboard**: Authenticated app showing user's past generations, deployment status, account settings, and team management.
- **Usage metering**: Free users get 3 trial generations. Pro users get 50/month. Enforced at API layer.
- **Terms & Privacy**: Required pages for legal compliance and Stripe acceptance.

## Capabilities

### New Capabilities

- `user-auth`: Registration, login, password reset, session management, auth guard for protected routes
- `persistence`: SQLite database with Drizzle ORM — users, teams, apps, usage tables
- `subscriptions`: Stripe Billing checkout for recurring plans, webhook-driven plan upgrades, usage-based enforcement
- `deployment`: Slug-based deployment, public page serving from dynamic route, duplicate detection
- `email`: Resend integration with React Email templates for welcome, receipt, and invite
- `dashboard`: Authenticated UI — app list, settings, billing management, team invites

### Modified Capabilities

- `generation-pipeline`: Existing `/api/generate` now requires auth, saves to DB, enforces usage limits. Trial endpoint remains public but capped at 3 runs.

## Impact

- **New dependencies**: `drizzle-orm`, `better-sqlite3`, `drizzle-kit`, `next-auth@beta`, `bcryptjs`, `resend`, `react-email`, `zod`
- **Modified routes**: `/api/generate` (auth required), `/tool` (moved inside auth route group)
- **New routes**: `/api/auth/*`, `/api/subscribe`, `/api/deploy`, `/api/apps`, `/api/invite`, `/login`, `/register`, `/dashboard`, `/settings`
- **New tables**: users, teams, teamMembers, apps, usage
- **Database file**: `./data/valoric.db` (gitignored)
- **Breaking**: `/api/generate` now returns 401 without session. Trial endpoint (`/api/trial`) remains public for unauthenticated users (3 runs).
