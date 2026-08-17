// ============================================================
// Verify all sample generations pass all 5 gates
// This proves the Valoric quality enforcement works on real outputs.
// ============================================================

import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { runAllGates, allPassed, failures } from './gates'

const files = [
  'generations/v1-classic-saas.html',
  'generations/v2-problem-solution.html',
  'generations/v3-minimal.html',
  'generations/v4-feature-rich.html',
  'generations/v5-conversion.html',
  'generations/v6-story.html',
]

describe('Sample Generations — All Pass 5 Gates', () => {
  for (const file of files) {
    it(`passes all gates: ${file}`, () => {
      const html = readFileSync(file, 'utf-8')
      const results = runAllGates(html)
      const fails = failures(results)
      if (fails.length > 0) {
        console.error(`\n${file} failures:`)
        for (const f of fails) {
          console.error(`  [${f.rule}] ${f.msg}`)
        }
      }
      expect(allPassed(results), `${file} failed gates`).toBe(true)
    })
  }
})
