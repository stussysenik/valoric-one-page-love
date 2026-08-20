'use client'

import Link from 'next/link'
import { useCallback, useState } from 'react'

type Version = {
  versionIndex: number
  html: string
  passed: boolean
  failures: Array<{ rule: string; path: string; msg: string }>
  document?: { appId: string; url: string; signature: string; publicKey: string; generatedAt: number }
}

type GenerationResult = {
  brief: string
  publicKey: string
  versions: Version[]
  summary: { total: number; passed: number; failed: number }
}

const starterBriefs = [
  'An AI writing coach for technical writers',
  'A weekly planning tool for remote teams',
  'A quieter way to ship product updates',
]

const directionNames = [
  'Classic SaaS',
  'Problem/Solution',
  'Minimal',
  'Feature-rich',
  'Conversion-focused',
  'Story-driven',
]

export default function ToolPage() {
  const [brief, setBrief] = useState('')
  const [result, setResult] = useState<GenerationResult | null>(null)
  const [selected, setSelected] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [needsAuth, setNeedsAuth] = useState(false)
  const [usageLimited, setUsageLimited] = useState(false)

  const generate = useCallback(async () => {
    if (!brief.trim() || loading) return

    setLoading(true)
    setError(null)
    setResult(null)
    setSelected(0)
    setNeedsAuth(false)
    setUsageLimited(false)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief }),
      })

      if (response.status === 401) {
        setNeedsAuth(true)
        setLoading(false)
        return
      }

      if (response.status === 429) {
        setUsageLimited(true)
        setLoading(false)
        return
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Generation failed')
      }

      setResult(data)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Generation failed')
    } finally {
      setLoading(false)
    }
  }, [brief, loading])

  const downloadHtml = (html: string, index: number) => {
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `valoric-${index + 1}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  const deployVersion = async (appId: string) => {
    try {
      const response = await fetch('/api/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appId }),
      })
      const data = await response.json()
      if (data.url) {
        window.open(data.url, '_blank')
      }
    } catch {
      setError('Deploy failed. Try again.')
    }
  }

  const current = result?.versions[selected]

  return (
    <main className="studio-shell">
      <header className="studio-nav">
        <Link href="/" className="studio-brand"><span>V</span> valoric</Link>
        <div className="studio-nav-meta">
          <span className="live-mark" /> STUDIO
        </div>
        <Link href="/" className="studio-exit">Exit studio ↗</Link>
      </header>

      <section className="studio-intro">
        <div>
          <p className="studio-eyebrow">Generation studio</p>
          <h1>Describe what<br /><em>you&apos;re building.</em></h1>
        </div>
        <p className="studio-description">
          Write a brief. Get six distinct landing pages back — each a different angle on your product, all meeting quality standards.
        </p>
      </section>

      <section className="studio-workspace">
        <aside className="brief-panel">
          <div className="panel-label">
            <span>01</span>
            <b>Write your brief</b>
          </div>

          <label htmlFor="brief">What are you building?</label>
          <textarea
            id="brief"
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') generate()
            }}
            placeholder="A tool that helps [audience] accomplish [goal] differently because [insight]."
            rows={5}
          />

          <div className="starter-list">
            <span>Try an example</span>
            {starterBriefs.map((starter) => (
              <button key={starter} onClick={() => setBrief(starter)}>
                {starter} ↗
              </button>
            ))}
          </div>

          <button
            className="generate-button"
            onClick={generate}
            disabled={loading || !brief.trim()}
          >
            {loading ? 'Generating six directions…' : 'Generate →'}
          </button>

          {needsAuth && (
            <Link href="/login?callbackUrl=/tool" className="upgrade-link">
              Sign in to generate →
            </Link>
          )}

          {usageLimited && (
            <Link href="/settings" className="upgrade-link">
              You&apos;ve reached your monthly limit. Upgrade →
            </Link>
          )}

          {error && <p className="studio-error">{error}</p>}

          <div className="constraint-note">
            <span>⌗</span>
            <p>
              <b>Quality enforcement</b>
              <br />Every output is checked for responsive design, real content, and visual hierarchy before it reaches you.
            </p>
          </div>
        </aside>

        <div className="output-panel">
          <div className="panel-label">
            <span>02</span>
            <b>Choose a direction</b>
            <span className="panel-status">
              {result ? `${result.summary.passed}/${result.summary.total} passed` : 'AWAITING BRIEF'}
            </span>
          </div>

          {loading && (
            <div className="loading-state">
              <span className="loading-orbit" />
              <b>Generating six directions</b>
              <p>Each variation explores a different information architecture.</p>
            </div>
          )}

          {!loading && !result && (
            <div className="empty-state">
              <span className="empty-index">01 — 06</span>
              <h2>Six landing pages<br /><em>appear here.</em></h2>
              <p>Write a brief and hit generate. All six directions render simultaneously.</p>
            </div>
          )}

          {result && (
            <>
              <div className="direction-tabs">
                {result.versions.map((version, index) => (
                  <button
                    key={version.versionIndex}
                    className={selected === index ? 'active' : ''}
                    onClick={() => setSelected(index)}
                  >
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <b>{directionNames[index] || `Direction ${index + 1}`}</b>
                    <small>{version.passed ? 'PASSED' : 'ISSUES'}</small>
                  </button>
                ))}
              </div>

              {current && (
                <div className="result-frame">
                  <div className="result-toolbar">
                    <span>direction-{String(selected + 1).padStart(2, '0')}.html</span>
                    <div style={{ display: 'flex', gap: 12 }}>
                      {current.document && (
                        <button onClick={() => deployVersion(current.document!.appId)}>
                          Deploy ↗
                        </button>
                      )}
                      <button onClick={() => downloadHtml(current.html, selected)}>
                        Download HTML ↗
                      </button>
                    </div>
                  </div>
                  <iframe
                    title={`Generated direction ${selected + 1}`}
                    srcDoc={current.html}
                    sandbox="allow-scripts"
                  />
                  <div className="result-footer">
                    <span>
                      <i /> {current.passed ? 'All quality gates passed' : 'Needs refinement'}
                    </span>
                    <span>{directionNames[selected]}</span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <section className="studio-kernel">
        <div>
          <p className="studio-eyebrow">How the pipeline works</p>
          <h2>Six directions.<br /><em>One quality bar.</em></h2>
          <p>
            Each brief spawns six parallel generations, each exploring a different information architecture.
            Outputs pass through quality gates before they reach you.
          </p>
        </div>
        <div className="kernel-steps">
          <div>
            <span>01</span>
            <b>Parallel generation</b>
            <small>Six LLM calls run simultaneously.</small>
          </div>
          <div>
            <span>02</span>
            <b>Quality gates</b>
            <small>Token purity, responsiveness, depth, no placeholders.</small>
          </div>
          <div>
            <span>03</span>
            <b>Sign &amp; store</b>
            <small>Cryptographic signature proves integrity.</small>
          </div>
        </div>
      </section>

      <footer className="studio-footer">
        <Link href="/">← Back to Valoric</Link>
        <span>Free tier: 3 generations/month</span>
        <span>No credit card required</span>
      </footer>
    </main>
  )
}
