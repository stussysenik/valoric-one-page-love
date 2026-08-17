// ============================================================
// Proxy — route protection & auth redirects
// Next.js 16 convention (replaces middleware)
// Edge Runtime compatible — NO Node.js module imports
// ============================================================

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const protectedRoutes = ['/dashboard', '/tool', '/settings']
const publicRoutes = ['/login', '/register', '/forgot-password']

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route))
  if (!isProtected) {
    return NextResponse.next()
  }

  // Optimistic check: only verify session cookie exists
  // Full auth validation happens in server components / route handlers
  const sessionCookie = request.cookies.get('authjs.session-token')
    ?? request.cookies.get('__Secure-authjs.session-token')

  if (!sessionCookie) {
    const loginUrl = new URL('/login', request.nextUrl)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/tool/:path*', '/settings/:path*'],
}
