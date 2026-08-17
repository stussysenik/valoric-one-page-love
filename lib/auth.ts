// ============================================================
// Valoric Auth — Auth.js v5 (NextAuth)
// Credentials provider + JWT sessions + Drizzle-backed users
// ============================================================

import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { db } from '@/lib/db'
import { users, teams } from '@/lib/db/schema'
import { authConfig } from './auth.config'

const GUEST_EMAIL = 'guest@valoric.app'
const GUEST_PASSWORD = 'valoric123'

async function ensureGuestUser() {
  const existing = await db.select().from(users).where(eq(users.email, GUEST_EMAIL)).limit(1)
  if (existing[0]) return existing[0]

  const userId = nanoid()
  const teamId = nanoid()
  await db.insert(users).values({
    id: userId,
    email: GUEST_EMAIL,
    passwordHash: await bcrypt.hash(GUEST_PASSWORD, 12),
    name: 'Guest',
  })
  await db.insert(teams).values({
    id: teamId,
    name: 'Guest team',
    ownerId: userId,
    plan: 'pro',
  })
  return { id: userId, email: GUEST_EMAIL }
}

interface AuthToken {
  id?: string
  plan?: 'free' | 'pro'
  teamId?: string | null
  name?: string | null
  email?: string | null
  picture?: string | null
  exp?: number
  iat?: number
  jti?: string
}

import type { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      plan: 'free' | 'pro'
      teamId: string | null
    } & DefaultSession['user']
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: async (credentials) => {
        const email = String(credentials.email || '').toLowerCase().trim()
        const password = String(credentials.password || '')

        if (!email || !password) return null

        if (email === GUEST_EMAIL) {
          if (password !== GUEST_PASSWORD) return null
          const guest = await ensureGuestUser()
          return { id: guest.id, email: guest.email, name: 'Guest' }
        }

        const found = await db.select().from(users).where(eq(users.email, email)).limit(1)
        const user = found[0]
        if (!user) return null

        const valid = await bcrypt.compare(password, user.passwordHash)
        if (!valid) return null

        return { id: user.id, email: user.email, name: user.name || undefined }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      const t = token as AuthToken
      if (user) {
        t.id = user.id
        const found = await db.select().from(users).where(eq(users.email, user.email!.toLowerCase())).limit(1)
        if (found[0]) {
          const userTeams = await db.select().from(teams).where(eq(teams.ownerId, found[0].id)).limit(1)
          t.plan = userTeams[0]?.plan === 'pro' ? 'pro' : 'free'
          t.teamId = userTeams[0]?.id ?? null
        }
      }
      return t as never
    },
    async session({ session, token }) {
      const t = token as AuthToken
      if (session.user) {
        session.user.id = t.id ?? ''
        session.user.plan = t.plan ?? 'free'
        session.user.teamId = t.teamId ?? null
      }
      return session
    },
  },
})
