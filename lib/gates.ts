// ============================================================
// Valoric Gates — Quality enforcement
// Every generated artifact must pass. Failures name their rule.
// ============================================================

import { VALID_HEX_VALUES } from './types'

export type GateResult =
  | { readonly pass: true }
  | { readonly pass: false; readonly rule: string; readonly path: string; readonly msg: string }

/** G1: Token purity — no hex literals outside the closed set */
export function gateTokenPurity(html: string): GateResult {
  const hexRegex = /#[0-9a-fA-F]{3,8}\b/g
  let match: RegExpExecArray | null

  while ((match = hexRegex.exec(html)) !== null) {
    const hex = match[0].toLowerCase()
    // Skip if it's in the valid set (case-insensitive)
    if (!VALID_HEX_VALUES.some(v => v.toLowerCase() === hex)) {
      return {
        pass: false,
        rule: 'token_hex_illegal',
        path: `offset:${match.index}`,
        msg: `Illegal hex color "${hex}" found. All colors must derive from the Valoric token set.`,
      }
    }
  }

  return { pass: true }
}

/** G2: Responsive — must have mobile breakpoints */
export function gateResponsive(html: string): GateResult {
  if (!html.includes('@media')) {
    return {
      pass: false,
      rule: 'responsive_missing',
      path: 'document',
      msg: 'No responsive breakpoints found. Must include @media queries for 320px, 768px, 1440px.',
    }
  }

  return { pass: true }
}

/** G3: Depth — minimum component count */
export function gateDepth(html: string): GateResult {
  // Count structural sections (heuristic: count section-like elements)
  const sectionCount = (html.match(/<(section|header|footer|main|article|div\s+class="valoric-section")/g) || []).length

  if (sectionCount < 3) {
    return {
      pass: false,
      rule: 'depth_insufficient',
      path: 'document',
      msg: `Only ${sectionCount} structural sections found. Minimum 3 required for a complete landing page.`,
    }
  }

  return { pass: true }
}

/** G4: Content — no placeholder text */
export function gateContent(html: string): GateResult {
  const lower = html.toLowerCase()

  // Unambiguous patterns — always indicate placeholder content
  const placeholders = ['lorem ipsum', 'todo', 'fixme', 'xxx', 'your text here']
  for (const p of placeholders) {
    if (lower.includes(p)) {
      return {
        pass: false,
        rule: 'content_placeholder',
        path: 'document',
        msg: `Placeholder text "${p}" found. All content must be meaningful.`,
      }
    }
  }

  // "placeholder" needs care: exclude CSS ::placeholder pseudo-element and
  // HTML placeholder="..." attributes (both are legitimate, not content).
  // Match the word only when NOT preceded by :: and NOT followed by =.
  const placeholderWordRegex = /(?<!::)\bplaceholder\b(?!\s*=\s*["'])/i
  if (placeholderWordRegex.test(html)) {
    return {
      pass: false,
      rule: 'content_placeholder',
      path: 'document',
      msg: `Placeholder text "placeholder" found. All content must be meaningful.`,
    }
  }

  return { pass: true }
}

/** G5: CTA presence — must have at least one call to action */
export function gateCTA(html: string): GateResult {
  const hasCTA = /class="[^"]*valoric-btn[^"]*"/.test(html) ||
                 /<(a|button)[^>]*>[\s\S]*?(get started|sign up|try|start|buy|subscribe|contact|download)[\s\S]*?<\/(a|button)>/i.test(html)

  if (!hasCTA) {
    return {
      pass: false,
      rule: 'cta_missing',
      path: 'document',
      msg: 'No call-to-action button found. Every landing page needs at least one CTA.',
    }
  }

  return { pass: true }
}

/** Run ALL gates. Returns first failure or all-pass. */
export function runAllGates(html: string): GateResult[] {
  const gates = [gateTokenPurity, gateResponsive, gateDepth, gateContent, gateCTA]
  const results: GateResult[] = []

  for (const gate of gates) {
    const result = gate(html)
    results.push(result)
  }

  return results
}

/** Check if all gates passed */
export function allPassed(results: GateResult[]): boolean {
  return results.every(r => r.pass)
}

/** Get only the failures */
export function failures(results: GateResult[]): Extract<GateResult, { pass: false }>[] {
  return results.filter(r => !r.pass) as Extract<GateResult, { pass: false }>[]
}
