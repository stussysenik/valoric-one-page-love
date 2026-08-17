// ============================================================
// Valoric Portal — Stripe Customer Portal Redirect
// POST /api/portal → { url } redirect to Stripe Customer Portal
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { createPortalSession } from '@/lib/stripe'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { teams } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Sign in to manage billing.' }, { status: 401 })
    }

    const baseUrl = process.env.DEPLOY_BASE_URL ||
      `https://${req.headers.get('host') || 'localhost:3000'}`

    const userTeams = await db.select().from(teams).where(eq(teams.ownerId, session.user.id)).limit(1)
    const customerId = userTeams[0]?.stripeCustomerId

    if (!customerId) {
      return NextResponse.json({ error: 'No subscription found.' }, { status: 404 })
    }

    const url = await createPortalSession({
      customerId,
      returnUrl: `${baseUrl}/settings`,
    })

    return NextResponse.json({ url })
  } catch (error) {
    console.error('[valoric] Portal error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create portal session' },
      { status: 500 }
    )
  }
}
