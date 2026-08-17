// ============================================================
// Valoric Settings — Account, Plan & Billing
// ============================================================

import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { teams } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { getGenerationsThisMonth, getLimits } from '@/lib/usage'
import SettingsActions from './settings-actions'

export default async function SettingsPage() {
  const session = await auth()
  if (!session?.user) {
    redirect('/login?callbackUrl=/settings')
  }

  const userTeams = await db.select().from(teams).where(eq(teams.ownerId, session.user.id)).limit(1)
  const team = userTeams[0]
  const used = await getGenerationsThisMonth(session.user.id)
  const { generations: limit, plan } = await getLimits(session.user.id)

  return (
    <main className="studio-shell">
      <nav className="studio-nav">
        <Link href="/" className="studio-brand"><span>V</span> valoric</Link>
        <div className="studio-nav-actions">
          <span className="dashboard-plan-badge">{plan}</span>
          <Link href="/dashboard" className="studio-exit">← Dashboard</Link>
        </div>
      </nav>

      <section className="settings-content">
        <div className="settings-header">
          <p className="studio-eyebrow">Settings</p>
          <h1>Account<br /><em>& billing.</em></h1>
        </div>

        <div className="settings-section">
          <h2>Plan</h2>
          <p>You are on the {plan === 'pro' ? 'Pro' : 'Free'} plan.</p>
          <div className="settings-row">
            <div>
              <p className="settings-label">Generations this month</p>
              <p className="settings-value">{used} of {limit} used</p>
            </div>
            {plan === 'pro' ? (
              <SettingsActions action="portal" />
            ) : (
              <SettingsActions action="upgrade" />
            )}
          </div>
        </div>

        <div className="settings-section">
          <h2>Account</h2>
          <div className="settings-row">
            <div>
              <p className="settings-label">Name</p>
              <p className="settings-value">{session.user.name || '—'}</p>
            </div>
          </div>
          <div className="settings-row" style={{ marginTop: 16 }}>
            <div>
              <p className="settings-label">Email</p>
              <p className="settings-value">{session.user.email}</p>
            </div>
          </div>
        </div>

        {team?.stripeCustomerId && (
          <div className="settings-section">
            <h2>Billing</h2>
            <p>Manage your subscription, update payment methods, and view invoices.</p>
            <SettingsActions action="portal" />
          </div>
        )}
      </section>
    </main>
  )
}
