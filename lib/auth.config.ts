// ============================================================
// Auth config — edge-safe, no native module imports
// Used by middleware.ts (Edge runtime) and auth.ts (Node runtime)
// ============================================================

import type { NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'

export const authConfig = {
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: async () => null, // overridden in auth.ts
    }),
  ],
} satisfies NextAuthConfig
