'use client'

import Link from 'next/link'
import { useState } from 'react'

const showcase = [
  { slug: 'v3-minimal', name: 'Minimal', note: 'One clear idea. Zero noise.', color: 'coral' },
  { slug: 'v2-problem-solution', name: 'Problem/Solution', note: 'Make the cost of inaction obvious.', color: 'blue' },
  { slug: 'v6-story', name: 'Story-driven', note: 'Turn the product into a point of view.', color: 'purple' },
]

const steps = [
  ['01', 'Describe', 'What are you building? Who is it for? What should visitors do?'],
  ['02', 'Generate', 'Six distinct landing pages appear simultaneously — each a different angle on your brief.'],
  ['03', 'Choose', 'Compare, pick a direction, deploy to a custom URL. Own the HTML.'],
]

export default function LandingPage() {
  const [active, setActive] = useState(showcase[0])

  return (
    <main className="site-shell">
      <nav className="nav container" aria-label="Primary">
        <Link href="/" className="wordmark"><span className="wordmark-mark">V</span> valoric</Link>
        <div className="nav-links">
          <a href="#how">How it works</a>
          <a href="#work">Examples</a>
          <a href="#pricing">Pricing</a>
          <Link href="/login" className="nav-secondary">Sign in</Link>
          <Link href="/tool" className="nav-cta">Start generating <span>↗</span></Link>
        </div>
      </nav>

      <section className="hero container">
        <div className="hero-copy">
          <p className="eyebrow"><span className="status-dot" /> Landing pages in seconds, not weeks</p>
          <h1>Describe what you&apos;re building.<br /><em>Get six landing pages back.</em></h1>
          <p className="hero-lede">
            Valoric generates six distinct, production-ready landing pages from your brief.
            Each one meets quality standards. All of them yours to deploy.
          </p>
          <div className="hero-actions">
            <Link href="/tool" className="button button-primary">Generate your first page <span>→</span></Link>
            <a href="#work" className="text-link">See examples <span>↓</span></a>
          </div>
          <div className="hero-meta">
            <span>✦ No credit card to try</span>
            <span>⌁ 3 free generations</span>
            <span>↗ Deploy to your domain</span>
          </div>
        </div>
        <div className="hero-art" aria-label="Valoric studio preview">
          <div className="art-topline"><span>VALORIC / STUDIO</span><span>● LIVE</span></div>
          <div className="art-grid-lines" />
          <div className="art-copy">
            <span className="art-kicker">Brief</span>
            <strong>An AI writing coach<br /><i>for technical teams.</i></strong>
            <span className="art-arrow">↗</span>
          </div>
          <div className="art-note">OUTPUT / 001<br /><b>Six directions.<br />One deployable page.</b></div>
          <div className="art-footer"><span>01 — 06</span><span>GENERATED IN 12s</span></div>
        </div>
      </section>

      <section className="how-section" id="how">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">How it works</p>
              <h2>Three steps.<br /><em>No design skills required.</em></h2>
            </div>
            <p>The entire loop — brief to deployed page — takes less than a minute.</p>
          </div>
          <div className="steps-grid">
            {steps.map(([number, title, copy]) => (
              <div className="step" key={number}>
                <span className="step-number">{number}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="proof-section" id="work">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Generated work</p>
              <h2>Six directions.<br /><em>One brief.</em></h2>
            </div>
            <p>Each variation explores a different information architecture. Same product, six distinct angles.</p>
          </div>
          <div className="proof-layout">
            <div className="template-list" role="tablist" aria-label="Generated directions">
              {showcase.map((item, index) => (
                <button
                  key={item.slug}
                  className={`template-tab ${active.slug === item.slug ? 'is-active' : ''}`}
                  onClick={() => setActive(item)}
                  role="tab"
                  aria-selected={active.slug === item.slug}
                >
                  <span>0{index + 1}</span>
                  <b>{item.name}</b>
                  <small>{item.note}</small>
                  <i>↗</i>
                </button>
              ))}
              <Link href="/tool" className="template-more">Generate your own <span>→</span></Link>
            </div>
            <div className={`preview-frame ${active.color}`}>
              <div className="preview-toolbar">
                <span><i /><i /><i /></span>
                <b>{active.slug}.html</b>
                <span className="passed">✓ Quality gates passed</span>
              </div>
              <div className="preview-window">
                <iframe
                  key={active.slug}
                  title={`${active.name} generated landing page`}
                  src={`/api/showcase/${active.slug}`}
                  loading="lazy"
                />
              </div>
              <div className="preview-caption">
                <span><b>{active.name}</b><br />{active.note}</span>
                <a href={`/api/showcase/${active.slug}`} target="_blank" rel="noreferrer">Open full page ↗</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pricing-section" id="pricing">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Pricing</p>
              <h2>Start free.<br /><em>Scale with usage.</em></h2>
            </div>
            <p>Free to try. Paid plans for teams who need volume and collaboration.</p>
          </div>
          <div className="pricing-grid">
            <article className="pricing-card">
              <span className="pricing-tier">Free</span>
              <h3>$0 <small>/ month</small></h3>
              <p className="pricing-desc">For trying Valoric and small projects.</p>
              <ul className="pricing-features">
                <li>3 generations per month</li>
                <li>1 deployment</li>
                <li>All 6 variations</li>
                <li>Quality-gated output</li>
              </ul>
              <Link href="/tool" className="button button-secondary">Start free →</Link>
            </article>
            <article className="pricing-card pricing-featured">
              <span className="pricing-tier">Pro</span>
              <h3>$29 <small>/ month</small></h3>
              <p className="pricing-desc">For founders and marketers shipping regularly.</p>
              <ul className="pricing-features">
                <li>50 generations per month</li>
                <li>Unlimited deployments</li>
                <li>Custom domains</li>
                <li>Download HTML</li>
                <li>Email support</li>
              </ul>
              <Link href="/tool" className="button button-primary">Start Pro trial →</Link>
            </article>
            <article className="pricing-card">
              <span className="pricing-tier">Team</span>
              <h3>$149 <small>/ month</small></h3>
              <p className="pricing-desc">For agencies and growth teams.</p>
              <ul className="pricing-features">
                <li>200 generations per month</li>
                <li>Up to 10 seats</li>
                <li>Shared workspace</li>
                <li>Brand templates</li>
                <li>Priority support</li>
              </ul>
              <Link href="/tool" className="button button-secondary">Start Team trial →</Link>
            </article>
          </div>
        </div>
      </section>

      <section className="final-cta">
        <div className="container">
          <p className="eyebrow">Ready when you are</p>
          <h2>Bring the brief.<br /><em>Leave with six pages.</em></h2>
          <Link href="/tool" className="button button-light">Open Valoric Studio <span>↗</span></Link>
        </div>
      </section>

      <footer className="footer container">
        <Link href="/" className="wordmark"><span className="wordmark-mark">V</span> valoric</Link>
        <span>Landing pages in seconds, not weeks.</span>
        <span>© 2026</span>
      </footer>
    </main>
  )
}
