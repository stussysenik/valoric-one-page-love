import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { nanoid } from 'nanoid'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { users, teams } from '@/lib/db/schema'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password, name } = body

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 })
    }

    const normalizedEmail = email.toLowerCase().trim()

    const existing = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1)
    if (existing[0]) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 })
    }

    const userId = nanoid()
    const teamId = nanoid()

    await db.insert(users).values({
      id: userId,
      email: normalizedEmail,
      passwordHash: await bcrypt.hash(password, 12),
      name: name || null,
    })

    await db.insert(teams).values({
      id: teamId,
      name: `${name || 'My'} team`,
      ownerId: userId,
      plan: 'free',
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[valoric] Registration error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Registration failed' },
      { status: 500 }
    )
  }
}
