// ============================================================
// Valoric Checkout Verify — Verify a Stripe Checkout Session
// POST /api/checkout/verify → { valid, sessionId, customerEmail }
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { verifyCheckoutSession } from '@/lib/stripe'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { sessionId } = body

    if (!sessionId) {
      return NextResponse.json({ error: 'sessionId is required' }, { status: 400 })
    }

    const result = await verifyCheckoutSession(sessionId)
    return NextResponse.json(result)
  } catch (error) {
    console.error('[valoric] Verify error:', error)
    return NextResponse.json(
      { valid: false, reason: error instanceof Error ? error.message : 'Verification failed' },
      { status: 500 }
    )
  }
}
