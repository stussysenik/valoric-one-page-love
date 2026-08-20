import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { Resend } from 'resend'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email } = body

    if (!email) {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 })
    }

    const normalizedEmail = email.toLowerCase().trim()

    const existing = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1)

    if (existing[0] && process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY)
      const baseUrl = process.env.DEPLOY_BASE_URL || 'http://localhost:3000'

      await resend.emails.send({
        from: process.env.RESEND_FROM || 'Valoric <noreply@valoric.app>',
        to: normalizedEmail,
        subject: 'Reset your Valoric password',
        html: `<p>We received a request to reset your Valoric password.</p>
<p><a href="${baseUrl}/login">Click here to sign in</a> and update your password from your settings.</p>
<p>If you didn't request this, you can safely ignore this email.</p>`,
      })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[valoric] Forgot password error:', error)
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 })
  }
}
