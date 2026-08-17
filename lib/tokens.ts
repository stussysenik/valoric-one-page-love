// ============================================================
// Valoric Design Token → CSS Emitter
// Generates the :root block + utility classes from the closed token set
// Every pixel derives from the seam. No literals at render time.
// ============================================================

import { TOKENS } from './types'

export function emitTokenCSS(): string {
  const lines: string[] = []

  lines.push(':root {')

  // Color tokens
  for (const [name, value] of Object.entries(TOKENS.color)) {
    lines.push(`  --color-${name}: ${value};`)
  }

  // Type tokens
  for (const [name, value] of Object.entries(TOKENS.type)) {
    lines.push(`  --type-${name}: ${value}px;`)
  }

  // Spacing tokens
  for (const [name, value] of Object.entries(TOKENS.spacing)) {
    lines.push(`  --spacing-${name}: ${value}px;`)
  }

  // Radius tokens
  for (const [name, value] of Object.entries(TOKENS.radius)) {
    lines.push(`  --radius-${name}: ${value}px;`)
  }

  // Motion tokens
  for (const [name, value] of Object.entries(TOKENS.motion)) {
    lines.push(`  --motion-${name}: ${value}ms;`)
  }

  lines.push('}')
  lines.push('')

  return lines.join('\n')
}

export function emitBaseStyles(): string {
  return `
* { margin: 0; padding: 0; box-sizing: border-box; }
html { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
body {
  background: var(--color-bg);
  color: var(--color-text);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
.valoric-container { max-width: 1200px; margin: 0 auto; padding: 0 var(--spacing-s24); }
.valoric-section { padding: var(--spacing-s64) 0; }
.valoric-btn {
  display: inline-block;
  padding: var(--spacing-s12) var(--spacing-s24);
  border-radius: var(--radius-pill);
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  border: none;
  transition: background var(--motion-fast) ease;
}
.valoric-btn-primary { background: var(--color-accent); color: #fff; }
.valoric-btn-primary:hover { background: var(--color-accent-hover); }
.valoric-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: var(--spacing-s24);
}
`
}
