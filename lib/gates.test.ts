// ============================================================
// Valoric Gate Tests — Proving the quality enforcement works
// Every gate is a pure function. Tests are deterministic.
// ============================================================

import { describe, it, expect } from 'vitest'
import {
  gateTokenPurity,
  gateResponsive,
  gateDepth,
  gateContent,
  gateCTA,
  runAllGates,
  allPassed,
  failures,
} from './gates'

// === Helper: minimal valid HTML that passes all gates ===
function validHTML(): string {
  return `<!DOCTYPE html>
<html><head><style>
:root { --valoric-color-bg: #0E0E10; --valoric-color-accent: #5C7CFF; }
@media (max-width: 768px) { .grid { grid-template-columns: 1fr; } }
@media (max-width: 320px) { .hero { padding: 16px; } }
@media (min-width: 1440px) { .container { max-width: 1200px; } }
</style></head>
<body>
<section class="valoric-section"><header><h1 class="valoric-display">Real Product Name</h1></header></section>
<section class="valoric-section"><div class="valoric-card"><p class="valoric-body">Meaningful content here.</p></div></section>
<section class="valoric-section"><footer><a class="valoric-btn valoric-btn-primary" href="#">Get Started</a></footer></section>
</body></html>`
}

// ============================================================
// G1: Token Purity
// ============================================================
describe('gateTokenPurity', () => {
  it('passes when all hex colors are from the closed token set', () => {
    const html = '<div style="color: #5C7CFF; background: #0E0E10;">Brand colors</div>'
    expect(gateTokenPurity(html)).toEqual({ pass: true })
  })

  it('passes on the full valid HTML', () => {
    expect(gateTokenPurity(validHTML())).toEqual({ pass: true })
  })

  it('fails when an illegal hex color is present', () => {
    const html = '<div style="color: #FF0000;">Red alert</div>'
    const result = gateTokenPurity(html)
    expect(result.pass).toBe(false)
    if (!result.pass) {
      expect(result.rule).toBe('token_hex_illegal')
      expect(result.msg).toContain('#ff0000')
    }
  })

  it('fails on near-miss hex values', () => {
    const html = '<div style="color: #5C7CFE;">Almost brand</div>'
    const result = gateTokenPurity(html)
    expect(result.pass).toBe(false)
  })

  it('is case-insensitive for valid tokens', () => {
    const html = '<div style="color: #5c7cff;">Lowercase brand</div>'
    expect(gateTokenPurity(html)).toEqual({ pass: true })
  })

  it('passes on HTML with no hex colors at all', () => {
    const html = '<div class="valoric-card">No colors here</div>'
    expect(gateTokenPurity(html)).toEqual({ pass: true })
  })
})

// ============================================================
// G2: Responsive
// ============================================================
describe('gateResponsive', () => {
  it('passes when @media queries are present', () => {
    const html = '<style>@media (max-width: 768px) { .x { color: red; } }</style>'
    expect(gateResponsive(html)).toEqual({ pass: true })
  })

  it('fails when no @media queries exist', () => {
    const html = '<style>.x { color: red; }</style>'
    const result = gateResponsive(html)
    expect(result.pass).toBe(false)
    if (!result.pass) {
      expect(result.rule).toBe('responsive_missing')
    }
  })

  it('fails on empty HTML', () => {
    const result = gateResponsive('')
    expect(result.pass).toBe(false)
  })
})

// ============================================================
// G3: Depth
// ============================================================
describe('gateDepth', () => {
  it('passes when 3+ structural sections exist', () => {
    const html = '<section>A</section><header>B</header><footer>C</footer>'
    expect(gateDepth(html)).toEqual({ pass: true })
  })

  it('passes with valoric-section class divs', () => {
    const html = '<div class="valoric-section">A</div><div class="valoric-section">B</div><div class="valoric-section">C</div>'
    expect(gateDepth(html)).toEqual({ pass: true })
  })

  it('fails when fewer than 3 sections exist', () => {
    const html = '<section>Only one</section>'
    const result = gateDepth(html)
    expect(result.pass).toBe(false)
    if (!result.pass) {
      expect(result.rule).toBe('depth_insufficient')
      expect(result.msg).toContain('1')
    }
  })

  it('fails on empty HTML', () => {
    const result = gateDepth('')
    expect(result.pass).toBe(false)
  })
})

// ============================================================
// G4: Content (no placeholders)
// ============================================================
describe('gateContent', () => {
  it('passes with meaningful content', () => {
    const html = '<p>Our project management tool helps remote teams collaborate.</p>'
    expect(gateContent(html)).toEqual({ pass: true })
  })

  it('fails on lorem ipsum', () => {
    const html = '<p>Lorem ipsum dolor sit amet</p>'
    const result = gateContent(html)
    expect(result.pass).toBe(false)
    if (!result.pass) {
      expect(result.rule).toBe('content_placeholder')
    }
  })

  it('fails on "placeholder" text', () => {
    const html = '<p>Placeholder content goes here</p>'
    expect(gateContent(html).pass).toBe(false)
  })

  it('fails on "todo" markers', () => {
    const html = '<p>TODO: write real copy</p>'
    expect(gateContent(html).pass).toBe(false)
  })

  it('fails on xxx markers', () => {
    const html = '<p>xxx</p>'
    expect(gateContent(html).pass).toBe(false)
  })

  it('is case-insensitive for placeholder detection', () => {
    const html = '<p>LOREM IPSUM</p>'
    expect(gateContent(html).pass).toBe(false)
  })

  it('passes on CSS ::placeholder pseudo-element (false positive guard)', () => {
    const html = '<style>.email-input::placeholder { color: #9A9AA6; }</style><p>Real content</p>'
    expect(gateContent(html)).toEqual({ pass: true })
  })

  it('passes on HTML placeholder attribute (false positive guard)', () => {
    const html = '<input type="email" placeholder="Enter your work email"><p>Real content</p>'
    expect(gateContent(html)).toEqual({ pass: true })
  })

  it('passes on both CSS ::placeholder and HTML placeholder attribute together', () => {
    const html = `<style>.x::placeholder { color: #9A9AA6; }</style>
<input placeholder="Enter your work email"><p>Real content</p>`
    expect(gateContent(html)).toEqual({ pass: true })
  })
})

// ============================================================
// G5: CTA Presence
// ============================================================
describe('gateCTA', () => {
  it('passes with a valoric-btn-primary', () => {
    const html = '<a class="valoric-btn valoric-btn-primary" href="#">Get Started</a>'
    expect(gateCTA(html)).toEqual({ pass: true })
  })

  it('passes with a button containing CTA text', () => {
    const html = '<button>Sign Up Now</button>'
    expect(gateCTA(html)).toEqual({ pass: true })
  })

  it('passes with an anchor containing "try"', () => {
    const html = '<a href="#">Try it free</a>'
    expect(gateCTA(html)).toEqual({ pass: true })
  })

  it('fails when no CTA exists', () => {
    const html = '<p>Just some text without any action.</p>'
    const result = gateCTA(html)
    expect(result.pass).toBe(false)
    if (!result.pass) {
      expect(result.rule).toBe('cta_missing')
    }
  })

  it('fails on empty HTML', () => {
    expect(gateCTA('').pass).toBe(false)
  })
})

// ============================================================
// Composite: runAllGates + allPassed + failures
// ============================================================
describe('runAllGates', () => {
  it('returns 5 results for valid HTML', () => {
    const results = runAllGates(validHTML())
    expect(results).toHaveLength(5)
    expect(allPassed(results)).toBe(true)
    expect(failures(results)).toHaveLength(0)
  })

  it('detects all failures in bad HTML', () => {
    const badHtml = '<div>Nothing here</div>'
    const results = runAllGates(badHtml)
    expect(allPassed(results)).toBe(false)
    const f = failures(results)
    expect(f.length).toBeGreaterThan(0)
    // Should fail: responsive, depth, content (no placeholder but also no real content), CTA
    const rules = f.map(x => x.rule)
    expect(rules).toContain('responsive_missing')
    expect(rules).toContain('depth_insufficient')
    expect(rules).toContain('cta_missing')
  })

  it('reports correct failure count for token violation only', () => {
    // Has @media, depth, content, CTA — but illegal hex
    const html = `<style>@media (max-width:768px){.x{grid-template-columns:1fr}}</style>
<section>A</section><section>B</section><section>C</section>
<a class="valoric-btn valoric-btn-primary" href="#">Start</a>
<div style="color:#FF0000">Bad color</div>`
    const results = runAllGates(html)
    const f = failures(results)
    expect(f).toHaveLength(1)
    expect(f[0].rule).toBe('token_hex_illegal')
  })
})
