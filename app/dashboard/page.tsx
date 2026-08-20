import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { createRegistry } from '@/lib/registry'
import { getGenerationsThisMonth, getLimits } from '@/lib/usage'

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user) {
    redirect('/login?callbackUrl=/dashboard')
  }

  const registry = createRegistry()
  const apps = await registry.listByUser(session.user.id, 50)
  const used = await getGenerationsThisMonth(session.user.id)
  const { generations: limit, plan } = await getLimits(session.user.id)

  return (
    <main className="studio-shell">
      <nav className="studio-nav">
        <Link href="/" className="studio-brand"><span>V</span> valoric</Link>
        <div className="studio-nav-actions">
          <span className="dashboard-plan-badge">{plan}</span>
          <Link href="/tool" className="studio-cta">New generation →</Link>
          <Link href="/settings" className="studio-exit">Settings</Link>
        </div>
      </nav>

      <section className="dashboard-content">
        <div className="dashboard-header">
          <div>
            <p className="studio-eyebrow">Dashboard</p>
            <h1>Your<br /><em>pages.</em></h1>
          </div>
          <div className="dashboard-usage">
            <span className="usage-count">{used}/{limit}</span>
            <span className="usage-label">generations this month</span>
            {plan === 'free' && (
              <Link href="/settings" className="usage-upgrade">Upgrade →</Link>
            )}
          </div>
        </div>

        {apps.length === 0 ? (
          <div className="dashboard-empty">
            <p className="studio-eyebrow">No pages yet</p>
            <h2>Generate your first<br /><em>landing page.</em></h2>
            <p className="dashboard-empty-desc">
              Describe what you&apos;re building and get six AI-generated variations in seconds.
            </p>
            <Link href="/tool" className="generate-button">Start generating →</Link>
          </div>
        ) : (
          <div className="app-grid">
            {apps.map((app) => (
              <article key={app.appId} className="app-card">
                <div className="app-card-header">
                  <span className={`app-status app-status--${app.status}`}>{app.status}</span>
                  <span className="app-date">
                    {new Date(app.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <h3 className="app-brief">{app.brief}</h3>
                <div className="app-card-actions">
                  {app.status === 'deployed' && app.slug ? (
                    <Link
                      href={`/api/showcase/${app.slug}`}
                      target="_blank"
                      className="app-action"
                    >
                      View live →
                    </Link>
                  ) : (
                    <Link href={`/tool?appId=${app.appId}`} className="app-action">
                      Deploy →
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
