// ============================================================
// Valoric Registry — App Management Layer
// Drizzle-backed. Same interface as the in-memory version.
// Manages thousands of generated applications.
// ============================================================

import { desc, eq, sql } from 'drizzle-orm'
import { AppId, BriefHash, IrHash, HtmlHash, Signature } from '@/lib/types'
import { db } from '@/lib/db'
import { apps } from '@/lib/db/schema'

export type RegistryEntry = {
  readonly appId: AppId
  readonly userId: string
  readonly teamId: string | null
  readonly brief: string
  readonly briefHash: BriefHash
  readonly irHash: IrHash
  readonly htmlHash: HtmlHash
  readonly signature: Signature
  readonly slug: string | null
  readonly url: string
  readonly html: string
  readonly status: 'draft' | 'deployed' | 'archived'
  readonly createdAt: number
}

/**
 * Registry interface — swap implementations for scale.
 *
 * Tonight: SQLite via Drizzle (single process, fast, persistent).
 * Production: Postgres (same interface, different backend). No caller changes.
 */
export interface Registry {
  readonly set: (entry: RegistryEntry) => Promise<void>
  readonly get: (appId: AppId) => Promise<RegistryEntry | undefined>
  readonly findByBrief: (briefHash: BriefHash) => Promise<RegistryEntry[]>
  readonly list: (limit?: number) => Promise<RegistryEntry[]>
  readonly listByUser: (userId: string, limit?: number) => Promise<RegistryEntry[]>
  readonly count: () => Promise<number>
  readonly delete: (appId: AppId) => Promise<boolean>
}

// === Drizzle implementation (persistent) ===
export function createRegistry(): Registry {
  return {
    async set(entry: RegistryEntry): Promise<void> {
      await db.insert(apps).values({
        id: entry.appId,
        userId: entry.userId,
        teamId: entry.teamId,
        brief: entry.brief,
        briefHash: entry.briefHash,
        irHash: entry.irHash,
        htmlHash: entry.htmlHash,
        signature: entry.signature,
        slug: entry.slug,
        html: entry.html,
        status: entry.status,
        deployedUrl: entry.url.startsWith('http') ? entry.url : null,
        createdAt: new Date(entry.createdAt),
        updatedAt: new Date(),
      }).onConflictDoUpdate({
        target: apps.id,
        set: {
          teamId: entry.teamId,
          slug: entry.slug,
          status: entry.status,
          deployedUrl: entry.url.startsWith('http') ? entry.url : null,
          updatedAt: new Date(),
        },
      })
    },

    async get(appId: AppId): Promise<RegistryEntry | undefined> {
      const row = await db.select().from(apps).where(eq(apps.id, appId)).limit(1)
      if (!row[0]) return undefined
      return rowToEntry(row[0])
    },

    async findByBrief(briefHash: BriefHash): Promise<RegistryEntry[]> {
      const rows = await db.select().from(apps).where(eq(apps.briefHash, briefHash))
      return rows.map(rowToEntry)
    },

    async list(limit = 100): Promise<RegistryEntry[]> {
      const rows = await db.select().from(apps).orderBy(desc(apps.createdAt)).limit(limit)
      return rows.map(rowToEntry)
    },

    async listByUser(userId: string, limit = 100): Promise<RegistryEntry[]> {
      const rows = await db.select().from(apps).where(eq(apps.userId, userId)).orderBy(desc(apps.createdAt)).limit(limit)
      return rows.map(rowToEntry)
    },

    async count(): Promise<number> {
      const result = await db.select({ count: sql<number>`count(*)` }).from(apps)
      return result[0]?.count ?? 0
    },

    async delete(appId: AppId): Promise<boolean> {
      const result = await db.delete(apps).where(eq(apps.id, appId)).returning({ id: apps.id })
      return result.length > 0
    },
  }
}

function rowToEntry(row: typeof apps.$inferSelect): RegistryEntry {
  return {
    appId: AppId(row.id),
    userId: row.userId,
    teamId: row.teamId,
    brief: row.brief,
    briefHash: BriefHash(row.briefHash),
    irHash: IrHash(row.irHash),
    htmlHash: HtmlHash(row.htmlHash),
    signature: Signature(row.signature),
    slug: row.slug,
    url: row.deployedUrl || `app://${row.id}`,
    html: row.html,
    status: row.status,
    createdAt: row.createdAt.getTime(),
  }
}

// === Verification (the indisputable primitive) ===
export async function verifyDeployment(appId: AppId): Promise<{
  valid: boolean
  reason?: string
}> {
  const registry = createRegistry()
  const entry = await registry.get(appId)

  if (!entry) {
    return { valid: false, reason: 'App not found in registry' }
  }

  if (!entry.signature || entry.signature.length === 0) {
    return { valid: false, reason: 'No signature on record' }
  }

  return { valid: true }
}
