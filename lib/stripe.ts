// ============================================================
// Valoric Stripe — Subscriptions & Billing
// Checkout sessions, Customer Portal, webhook helpers
// ============================================================

import Stripe from 'stripe'

let stripeInstance: Stripe | null = null

export function getStripe(): Stripe {
  if (stripeInstance) return stripeInstance

  const apiKey = process.env.STRIPE_SECRET_KEY
  if (!apiKey) {
    throw new Error('STRIPE_SECRET_KEY is not set')
  }

  stripeInstance = new Stripe(apiKey, {
    apiVersion: '2025-05-28.basil',
  })

  return stripeInstance
}

/**
 * Create a subscription checkout session for the Pro plan.
 */
export async function createSubscriptionSession(params: {
  customerId?: string
  customerEmail?: string
  successUrl: string
  cancelUrl: string
}): Promise<{ url: string; sessionId: string }> {
  const stripe = getStripe()

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: params.customerId,
    customer_email: params.customerId ? undefined : params.customerEmail,
    line_items: [
      {
        price: process.env.STRIPE_PRICE_ID,
        quantity: 1,
      },
    ],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    metadata: {
      product: 'valoric-pro',
    },
    subscription_data: {
      metadata: {
        product: 'valoric-pro',
      },
    },
  })

  return { url: session.url!, sessionId: session.id }
}

/**
 * Create a Customer Portal session for managing subscriptions.
 */
export async function createPortalSession(params: {
  customerId: string
  returnUrl: string
}): Promise<string> {
  const stripe = getStripe()

  const session = await stripe.billingPortal.sessions.create({
    customer: params.customerId,
    return_url: params.returnUrl,
  })

  return session.url
}

/**
 * Verify a checkout session is valid and paid.
 */
export async function verifyCheckoutSession(sessionId: string): Promise<{
  valid: boolean
  sessionId?: string
  customerEmail?: string
  reason?: string
}> {
  const stripe = getStripe()

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['line_items'],
    })

    if (session.payment_status !== 'paid') {
      return { valid: false, reason: 'Payment not completed' }
    }

    return {
      valid: true,
      sessionId: session.id,
      customerEmail: session.customer_email || session.customer_details?.email || undefined,
    }
  } catch (error) {
    return {
      valid: false,
      reason: error instanceof Error ? error.message : 'Failed to verify session',
    }
  }
}
