// ============================================================
// Valoric Webhook — Stripe Event Handler
// Handles subscription lifecycle and checkout completion.
// POST /api/webhook
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { teams } from '@/lib/db/schema'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function getStripe(): Stripe {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2025-05-28.basil',
  })
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')

  if (!sig) {
    return NextResponse.json({ error: 'Missing stripe-signature' }, { status: 400 })
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    console.error('[valoric] STRIPE_WEBHOOK_SECRET not set')
    return NextResponse.json({ error: 'Webhook not configured' }, { status: 500 })
  }

  const stripe = getStripe()

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch (err) {
    console.error('[valoric] Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      await handleCheckoutCompleted(session)
      break
    }

    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription
      await handleSubscriptionUpdated(subscription)
      break
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription
      await handleSubscriptionDeleted(subscription)
      break
    }

    default:
      console.log(`[valoric] Unhandled event: ${event.type}`)
  }

  return NextResponse.json({ received: true })
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const customerId =
    typeof session.customer === 'string' ? session.customer : session.customer?.id

  if (!customerId || session.mode !== 'subscription') return

  // Subscription ID is available on the session after completion
  const subscriptionId =
    typeof session.subscription === 'string' ? session.subscription : session.subscription?.id

  if (!subscriptionId) return

  const existing = await db.select().from(teams).where(eq(teams.stripeCustomerId, customerId)).limit(1)
  if (!existing[0]) return

  await db.update(teams).set({
    plan: 'pro',
    stripeSubscriptionId: subscriptionId,
  }).where(eq(teams.id, existing[0].id))

  console.log(`[valoric] Activated Pro plan for team ${existing[0].id}`)
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const customerId = typeof subscription.customer === 'string'
    ? subscription.customer
    : subscription.customer?.id

  if (!customerId) return

  const existing = await db.select().from(teams).where(eq(teams.stripeCustomerId, customerId)).limit(1)
  if (!existing[0]) return

  const isActive = subscription.status === 'active'
  const plan = isActive ? 'pro' : 'free'

  await db.update(teams).set({
    plan,
    stripeSubscriptionId: subscription.id,
  }).where(eq(teams.id, existing[0].id))

  console.log(`[valoric] Updated team ${existing[0].id} to plan=${plan} (status=${subscription.status})`)
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customerId = typeof subscription.customer === 'string'
    ? subscription.customer
    : subscription.customer?.id

  if (!customerId) return

  const existing = await db.select().from(teams).where(eq(teams.stripeCustomerId, customerId)).limit(1)
  if (!existing[0]) return

  await db.update(teams).set({
    plan: 'free',
  }).where(eq(teams.id, existing[0].id))

  console.log(`[valoric] Downgraded team ${existing[0].id} to free (subscription cancelled)`)
}
