// ============================================================
// Valoric Usage — Generation & Deployment Metering
// Tracks per-user monthly usage, enforces plan limits
// ============================================================

import { nanoid } from 'nanoid'
import { eq, and } from 'drizzle-orm'
import { db } from '@/lib/db'
import { usage, teams } from '@/lib/db/schema'

export const LIMITS = {
  free: {
    generations: 3,
    deployments: 1,
  },
  pro: {
    generations: 50,
    deployments: 100,
  },
} as const

function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

async function getUsageRow(userId: string, month: string) {
  const rows = await db.select().from(usage).where(
    and(eq(usage.userId, userId), eq(usage.month, month))
  ).limit(1)
  return rows[0]
}

export async function getGenerationsThisMonth(userId: string): Promise<number> {
  const row = await getUsageRow(userId, currentMonth())
  return row?.generations ?? 0
}

export async function getUserPlan(userId: string): Promise<'free' | 'pro'> {
  const teamRows = await db.select().from(teams).where(eq(teams.ownerId, userId)).limit(1)
  return teamRows[0]?.plan === 'pro' ? 'pro' : 'free'
}

export async function getLimits(userId: string) {
  const plan = await getUserPlan(userId)
  return { ...LIMITS[plan], plan }
}

/**
 * Check if a user has not exceeded their generation limit.
 */
export async function canGenerate(userId: string): Promise<{
  allowed: boolean
  used: number
  limit: number
  plan: 'free' | 'pro'
}> {
  const plan = await getUserPlan(userId)
  const limit = LIMITS[plan].generations
  const used = await getGenerationsThisMonth(userId)

  return {
    allowed: used < limit,
    used,
    limit,
    plan,
  }
}

/**
 * Increment the generation counter for the current month.
 * Creates the usage row if it doesn't exist.
 */
export async function recordGeneration(userId: string): Promise<void> {
  const month = currentMonth()
  const existing = await getUsageRow(userId, month)

  if (existing) {
    await db.update(usage)
      .set({ generations: existing.generations + 1 })
      .where(eq(usage.id, existing.id))
  } else {
    await db.insert(usage).values({
      id: nanoid(),
      userId,
      month,
      generations: 1,
      deployments: 0,
    })
  }
}

/**
 * Increment the deployment counter for the current month.
 */
export async function recordDeployment(userId: string): Promise<void> {
  const month = currentMonth()
  const existing = await getUsageRow(userId, month)

  if (existing) {
    await db.update(usage)
      .set({ deployments: existing.deployments + 1 })
      .where(eq(usage.id, existing.id))
  } else {
    await db.insert(usage).values({
      id: nanoid(),
      userId,
      month,
      generations: 0,
      deployments: 1,
    })
  }
}
