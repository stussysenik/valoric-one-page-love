// ============================================================
// Verify all generation samples pass all 5 gates
// Run with: npx tsx lib/verify-generations.ts
// ============================================================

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

let totalPassed = 0
let totalFailed = 0

for (const file of files) {
  const html = readFileSync(file, 'utf-8')
  const results = runAllGates(html)
  const passed = allPassed(results)
  const fails = failures(results)

  if (passed) {
    totalPassed++
    console.log(`✓ ${file} — ALL GATES PASSED`)
  } else {
    totalFailed++
    console.log(`✗ ${file} — ${fails.length} FAILURE(S):`)
    for (const f of fails) {
      console.log(`    [${f.rule}] ${f.msg}`)
    }
  }
}

console.log(`\n${'='.repeat(50)}`)
console.log(`RESULT: ${totalPassed} passed, ${totalFailed} failed out of ${files.length} files`)

if (totalFailed > 0) {
  process.exit(1)
}
