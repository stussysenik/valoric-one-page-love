// ============================================================
// Valoric Checkout — Create Stripe Subscription Session
// POST /api/checkout → { url } redirect to Stripe
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { createSubscriptionSession } from '@/lib/stripe'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { teams } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Sign in to subscribe.' }, { status: 401 })
    }

    if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY.includes('replace')) {
      return NextResponse.json(
        { error: 'Subscriptions are not configured. Add a live STRIPE_SECRET_KEY to enable checkout.' },
        { status: 503 },
      )
    }

    if (!process.env.STRIPE_PRICE_ID) {
      return NextResponse.json(
        { error: 'STRIPE_PRICE_ID is not set.' },
        { status: 503 },
      )
    }

    const baseUrl = process.env.DEPLOY_BASE_URL ||
      `https://${req.headers.get('host') || 'localhost:3000'}`

    // Look up existing Stripe customer ID
    const userTeams = await db.select().from(teams).where(eq(teams.ownerId, session.user.id)).limit(1)
    const customerId = userTeams[0]?.stripeCustomerId ?? undefined

    const result = await createSubscriptionSession({
      customerId,
      customerEmail: session.user.email ?? undefined,
      successUrl: `${baseUrl}/dashboard?subscription=success`,
      cancelUrl: `${baseUrl}/settings?subscription=cancelled`,
    })

    return NextResponse.json({ url: result.url })
  } catch (error) {
    console.error('[valoric] Checkout error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}
