'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const res = await fetch('/api/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })

    setLoading(false)

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || 'Something went wrong.')
      return
    }

    setSent(true)
  }

  return (
    <main className="studio-shell">
      <nav className="studio-nav">
        <Link href="/" className="studio-brand"><span>V</span> valoric</Link>
        <Link href="/" className="studio-exit">← Back to home</Link>
      </nav>

      <section className="auth-shell">
        <div className="auth-card">
          <p className="studio-eyebrow">Reset password</p>
          <h1>Let&apos;s get<br /><em>you back in.</em></h1>

          {sent ? (
            <p className="auth-success">
              If an account exists for {email}, a reset link has been sent. Check your inbox.
            </p>
          ) : (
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

              {error && <p className="studio-error">{error}</p>}

              <button type="submit" className="generate-button" disabled={loading}>
                {loading ? 'Sending…' : 'Send reset link →'}
              </button>
            </form>
          )}

          <div className="auth-links">
            <Link href="/login">← Back to sign in</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
