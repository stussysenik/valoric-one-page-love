import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { Resend } from 'resend'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json()

    if (!email) {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 })
    }

    const normalizedEmail = email.toLowerCase().trim()

    const found = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1)
    const user = found[0]

    // Always return OK to prevent email enumeration
    if (!user) {
      return NextResponse.json({ ok: true })
    }

    // In production, generate a reset token and send email
    // For now, we acknowledge receipt without sending (token system comes later)
    if (process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY)
      await resend.emails.send({
        from: process.env.RESEND_FROM || 'Valoric <noreply@valoric.app>',
        to: normalizedEmail,
        subject: 'Reset your Valoric password',
        html: `<p>Hello${user.name ? ` ${user.name}` : ''},</p><p>You requested a password reset. This feature is coming soon — please reach out to support for now.</p>`,
      })
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
