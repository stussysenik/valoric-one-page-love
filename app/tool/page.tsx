'use client'

import Link from 'next/link'
import { useCallback, useState } from 'react'

type Version = { versionIndex: number; html: string; passed: boolean; failures: Array<{ rule: string; path: string; msg: string }>; document?: { appId: string; signature: string } }
type Result = { brief: string; versions: Version[]; summary: { total: number; passed: number; failed: number }; mode?: 'trial' | 'paid' }

const starterBriefs = ['A weekly planning tool for remote teams', 'A finance workflow for small operators', 'A quieter way to ship product updates']

export default function ToolPage() {
  const [brief, setBrief] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [selected, setSelected] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [trialRuns, setTrialRuns] = useState(() => typeof window === 'undefined' ? 0 : Number(localStorage.getItem('valoric_trial_runs') || '0'))
  const [paid] = useState(() => typeof window !== 'undefined' && Boolean(localStorage.getItem('valoric_session_id')))

  const startCheckout = useCallback(async () => {
    setError(null)
    const response = await fetch('/api/checkout', { method: 'POST' })
    const data = await response.json() as { url?: string; error?: string }
    if (data.url) window.location.href = data.url
    else setError('Paid unlock is not configured yet. Your free trial is still ready to use.')
  }, [])

  const generate = useCallback(async () => {
    if (!brief.trim() || loading) return
    if (!paid && trialRuns >= 3) { startCheckout(); return }
    setLoading(true); setError(null); setResult(null); setSelected(0)
    try {
      const isPaid = paid
      const response = await fetch(isPaid ? '/api/generate' : '/api/trial', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isPaid ? { brief, sessionId: localStorage.getItem('valoric_session_id') } : { brief }),
      })
      const data = await response.json() as Result & { error?: string }
      if (!response.ok) throw new Error(data.error || 'Generation failed')
      setResult(data)
      if (!isPaid) { const nextRuns = trialRuns + 1; setTrialRuns(nextRuns); localStorage.setItem('valoric_trial_runs', String(nextRuns)) }
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Generation failed') }
    finally { setLoading(false) }
  }, [brief, loading, paid, trialRuns, startCheckout])

  const download = (html: string, name: string) => {
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = `${name}.html`; anchor.click(); URL.revokeObjectURL(url)
  }

  const current = result?.versions[selected]
  const remaining = Math.max(0, 3 - trialRuns)

  return <main className="studio-shell">
    <header className="studio-nav"><Link href="/" className="studio-brand"><span>V</span> valoric</Link><div className="studio-nav-meta"><span className="live-mark" /> KERNEL / 01</div><Link href="/" className="studio-exit">Exit studio ↗</Link></header>
    <section className="studio-intro"><div><p className="studio-eyebrow">The one-page generation studio</p><h1>Give the idea<br /><em>a better fold.</em></h1></div><p className="studio-description">Write the brief once. The kernel turns it into three distinct, inspectable landing pages — each shaped around a different product decision.</p></section>
    <section className="studio-workspace">
      <aside className="brief-panel"><div className="panel-label"><span>01</span><b>Brief the kernel</b><span className="panel-status">{paid ? 'PAID UNLOCK' : `${remaining} FREE ${remaining === 1 ? 'TRY' : 'TRIES'}`}</span></div><label htmlFor="brief">What are you building?</label><textarea id="brief" value={brief} onChange={(event) => setBrief(event.target.value)} onKeyDown={(event) => { if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') generate() }} placeholder="A workflow that helps..." rows={5} /><div className="starter-list"><span>Try a starting point</span>{starterBriefs.map((starter) => <button key={starter} onClick={() => setBrief(starter)}>{starter} ↗</button>)}</div><button className="generate-button" onClick={generate} disabled={loading || !brief.trim()}>{loading ? 'Composing the fold…' : paid ? 'Generate six directions →' : remaining ? 'Generate three free directions →' : 'Unlock the full kernel →'}</button>{!remaining && !paid && <button className="upgrade-link" onClick={startCheckout}>Unlock six AI directions for $19 ↗</button>}{error && <p className="studio-error">{error}</p>}<div className="constraint-note"><span>⌗</span><p><b>Layout constraint engine</b><br />Every fold gets one job, one proof point, and one next action.</p></div></aside>
      <div className="output-panel"><div className="panel-label"><span>02</span><b>Choose a direction</b><span className="panel-status">{result ? `${result.summary.passed}/${result.summary.total} GATES PASSED` : 'WAITING FOR A BRIEF'}</span></div>{loading && <div className="loading-state"><span className="loading-orbit" /><b>Exploring the space</b><p>Comparing hierarchy, proof, and pressure.</p></div>}{!loading && !result && <div className="empty-state"><span className="empty-index">A / B / C</span><h2>Your first fold<br /><em>starts here.</em></h2><p>Three directions appear here as working pages. You can open, inspect, and download any one.</p></div>}{result && <><div className="direction-tabs">{result.versions.map((version, index) => <button key={version.versionIndex} className={selected === index ? 'active' : ''} onClick={() => setSelected(index)}><span>0{index + 1}</span><b>{['The signal', 'The wedge', 'The proof'][index] || `Direction ${index + 1}`}</b><small>{version.passed ? 'GATED / READY' : 'NEEDS EDIT'}</small></button>)}</div>{current && <div className="result-frame"><div className="result-toolbar"><span>fold-{String(selected + 1).padStart(2, '0')}.html</span><button onClick={() => download(current.html, `valoric-${selected + 1}`)}>Download HTML ↗</button></div><iframe title={`Generated direction ${selected + 1}`} srcDoc={current.html} sandbox="allow-scripts" /><div className="result-footer"><span><i /> {current.passed ? 'Quality gates passed' : 'Needs refinement'}</span><span>3:2 paper ratio / responsive</span></div></div>}</>}</div>
    </section>
    <section className="studio-kernel"><div><p className="studio-eyebrow">03 / The kernel underneath</p><h2>Show, don’t tell.<br /><em>Ship the proof.</em></h2><p>Valoric keeps the system small: a product brief, a set of layout constraints, and a quality loop that makes the output legible to humans and machines.</p></div><div className="kernel-steps"><div><span>01</span><b>Brief</b><small>Product value, audience, tension.</small></div><div><span>02</span><b>Occupy</b><small>Fold ratio, rhythm, visual weight.</small></div><div><span>03</span><b>Prove</b><small>Responsive, gated, portable HTML.</small></div></div></section>
    <footer className="studio-footer"><Link href="/">← Back to Valoric</Link><span>Built for people doing the work.</span><span>Free trial · no card required</span></footer>
  </main>
}
