'use client'

import { Suspense, useState } from 'react'
import { signIn } from 'next-auth/react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/tool'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    setLoading(false)

    if (result?.error) {
      setError('Invalid email or password.')
      return
    }

    router.push(callbackUrl)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <label htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        autoComplete="email"
      />

      <label htmlFor="password">Password</label>
      <input
        id="password"
        type="password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••••"
        autoComplete="current-password"
      />

      {error && <p className="studio-error">{error}</p>}

      <button type="submit" className="generate-button" disabled={loading}>
        {loading ? 'Signing in…' : 'Sign in →'}
      </button>
    </form>
  )
}

function GuestEntry() {
  const [guestLoading, setGuestLoading] = useState(false)

  async function handleGuest() {
    setGuestLoading(true)
    const result = await signIn('credentials', {
      email: 'guest@valoric.app',
      password: 'valoric123',
      redirect: false,
    })
    if (result?.error) {
      setGuestLoading(false)
      return
    }
    window.location.href = '/tool'
  }

  return (
    <div className="guest-entry">
      <p className="studio-eyebrow">No account needed</p>
      <button type="button" className="guest-button" onClick={handleGuest} disabled={guestLoading}>
        {guestLoading ? 'Entering…' : 'Enter as guest →'}
      </button>
      <p className="guest-note">Full access · no sign-up · test credentials auto-provisioned</p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <main className="studio-shell">
      <nav className="studio-nav">
        <Link href="/" className="studio-brand"><span>V</span> valoric</Link>
        <Link href="/" className="studio-exit">← Back to home</Link>
      </nav>

      <section className="auth-shell">
        <div className="auth-card">
          <p className="studio-eyebrow">Sign in</p>
          <h1>Welcome<br /><em>back.</em></h1>

          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>

          <GuestEntry />

          <div className="auth-links">
            <Link href="/forgot-password">Forgot password?</Link>
            <span>·</span>
            <Link href="/register">Create account</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
