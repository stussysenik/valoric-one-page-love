## Context

Valoric is an AI landing page generator with a working pipeline (brief → 6 quality-gated variations → signed HTML). It currently lacks B2B infrastructure: no auth, in-memory storage, no recurring billing, no deployment, no email. This design adds the minimum layer to make it sellable within a weekend hackathon scope.

The generation pipeline (`lib/gates.ts`, `lib/crypto.ts`, `lib/registry.ts`) is the moat — it stays unchanged. We wrap it with auth, persistence, and billing.

## Goals / Non-Goals

**Goals:**
- Stranger can sign up, pay, generate, deploy, get receipt — zero human intervention
- SQLite persistence replaces in-memory registry (same interface)
- Stripe Billing with subscription + metered usage for AI generations
- Public deployment at `{slug}.valoric.app`
- Transactional emails (welcome, receipt, invite)
- Authenticated dashboard

**Non-Goals:**
- Multi-region deployment or CDN (single Vercel deployment)
- Advanced team RBAC (owner/member only, no custom roles)
- SSO or OAuth social login (email/password only for v1)
- Custom domains on subdomains (manual workaround only)
- AI Gateway routing (Stripe AI Gateway is private preview — not available)
- Real-time collaboration or version history

## Decisions

### 1. SQLite + Drizzle ORM (not Postgres)

**Choice:** SQLite via `better-sqlite3` with Drizzle ORM.
**Why:** Zero-config, file-based, no external service. Perfect for hackathon scale and single-instance deployment. Drizzle provides type safety and migrations.
**Alternatives considered:** Postgres (requires managed service, overkill for v1), Prisma (heavier, slower migrations), raw SQL (no type safety).

### 2. Auth.js v5 (NextAuth)

**Choice:** Auth.js v5 with credentials provider + bcrypt.
**Why:** Native Next.js integration, session-based, no external auth provider needed. Middleware-based route protection.
**Alternatives considered:** Clerk (external dependency, cost), Supabase Auth (ties us to their stack), custom JWT (reinventing the wheel).

### 3. Stripe Subscription + Metered Overages

**Choice:** $199/mo base subscription with 50 generations included, overage billed at $3/gen.
**Why:** Aligns with Stripe's recommended model for AI products ("subscription with metered overages"). Predictable revenue + scales with usage.
**Alternatives considered:** Pure metered billing (unpredictable for customers), one-time credits only (no MRR), tiered plans (complexity for v1).

**Note on Stripe Token Billing:** Stripe's LLM token billing is private preview (not publicly available). We use their standard Meter API instead — report generation counts as usage events.

### 4. Stripe MCP Server for Agent Integration

**Choice:** Use Stripe's MCP server (`https://mcp.stripe.com`) for agent-driven Stripe operations.
**Why:** Enables agentic IDE to create products, prices, meters, and customers directly during setup. Aligns with the project's AI-first identity.
**Alternatives considered:** Manual Dashboard setup (slower, error-prone), Stripe CLI only (less integrated).

### 5. Resend + React Email

**Choice:** Resend for delivery, React Email for templates.
**Why:** Developer-friendly API, great DX, React-based templates match our stack.
**Alternatives considered:** SendGrid (more complex), Postmark (less React-native), Nodemailer (self-hosted, deliverability issues).

### 6. Slug-Based Deployment via Dynamic Route

**Choice:** Deployed pages served from `app/api/showcase/[slug]/route.ts` reading from DB.
**Why:** No build step needed, instant deployment, works on Vercel serverless.
**Alternatives considered:** Static export (requires rebuild), separate hosting (operational overhead), edge functions (unnecessary for v1).

### 7. Registry Interface Preservation

**Choice:** Keep the existing `Registry` interface (`set`, `get`, `findByBrief`, `list`, `count`, `delete`) backed by Drizzle instead of in-memory Map.
**Why:** `/api/generate` and `/api/trial` callers stay unchanged. Minimal diff, surgical swap.
**Alternatives considered:** Rewrite all callers (too invasive), add new DB functions alongside (duplication).

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| SQLite write concurrency on Vercel | Acceptable for hackathon scale; upgrade to Postgres if needed |
| Stripe webhook delivery failures | Idempotent processing; verify signature; log failures |
| Email deliverability | Resend handles this; monitor bounce/complaint rates |
| Slug squatting | First-come-first-served; add dispute process later |
| bcrypt in edge runtime | Run auth in Node.js runtime only (not edge) |
| Metered billing aggregation lag | Stripe aggregates at billing period end; we track locally for real-time limits |

## Migration Plan

1. Add Drizzle schema and generate migration
2. Run migration to create tables (SQLite creates file automatically)
3. Swap registry implementation (interface stays same)
4. Add auth routes and middleware
5. Add subscription routes with Stripe Checkout
6. Add webhook handler for subscription lifecycle
7. Add deployment route and showcase page
8. Add email triggers
9. Add dashboard and settings UI

**Rollback:** Each phase is independent. If auth breaks, registry still works. If Stripe fails, local generation still works.

## Open Questions

- Should we use Stripe's new Agent Skills for setup automation, or manual `stripe agent setup`?
- Do we need Stripe Customer Portal for self-service billing management, or is "email support" sufficient for v1?
- Should free trial generations be tracked by localStorage (current) or by IP/device fingerprint?
