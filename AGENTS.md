<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# OpenSpec Workflow (Default)

This project uses [OpenSpec](https://github.com/fission-ai/openspec) for spec-driven development. All feature work follows this flow:

## Workflow

1. **Propose** → `openspec propose` or create change manually in `openspec/changes/<name>/`
2. **Specify** → Write `specs/<capability>/spec.md` for each capability
3. **Design** → Write `design.md` with technical decisions
4. **Task** → Write `tasks.md` with checkbox checklist
5. **Apply** → Implement tasks, checking them off as you go
6. **Archive** → `openspec archive` when complete

## Commands

| Command | Purpose |
|---------|---------|
| `openspec status --change "<name>"` | View artifact completion status |
| `openspec instructions <artifact> --change "<name>"` | Get writing instructions |
| `openspec validate --change "<name>"` | Validate all artifacts |
| `openspec list` | List all changes |

## Artifact Dependencies

```
proposal → specs + design → tasks → implementation
```

## Current Change

**b2b-product-v1**: Transform Valoric prototype into a sellable B2B product with accounts, persistence, subscriptions, deployment, and email.

## Convention

- Every non-trivial change gets an OpenSpec change folder
- Specs define WHAT, design defines HOW, tasks define the work
- No code changes without a spec (except bugfixes/tiny edits)
- Archive changes after completion to keep the tree clean

# Project Notes

- **Moat**: The generation pipeline (`lib/gates.ts`, `lib/crypto.ts`) is the core differentiator — preserve it
- **Registry interface**: Must stay intact (`set`, `get`, `findByBrief`, `list`, `count`, `delete`)
- **Stripe**: Use `STRIPE_PUBLISHABLE_KEY` for client-side, `STRIPE_SECRET_KEY` for server-side
- **Convex noted**: Considered for future but SQLite + Drizzle stays for v1
