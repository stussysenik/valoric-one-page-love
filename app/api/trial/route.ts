import { NextResponse } from 'next/server'

type TrialRequest = { brief?: string }

const escapeHtml = (value: string) => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;')

const directions = [
  { name: 'The signal', kicker: 'Decision page', accent: 'oklch(70% .15 75)', layout: 'clear the noise' },
  { name: 'The wedge', kicker: 'Point of view', accent: 'oklch(66% .15 28)', layout: 'start with the tension' },
  { name: 'The proof', kicker: 'Evidence page', accent: 'oklch(62% .13 220)', layout: 'show the working' },
]

function createPage(brief: string, index: number): string {
  const direction = directions[index]
  const safeBrief = escapeHtml(brief)
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeBrief} — ${direction.name}</title><style>
  :root{color-scheme:light;--ink:oklch(18% .025 45);--paper:oklch(95% .02 65);--muted:oklch(48% .025 45);--accent:${direction.accent}}
  *{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.45 system-ui,sans-serif}main{min-height:100vh;display:grid;grid-template-rows:auto 1fr auto;padding:28px clamp(24px,6vw,90px)}header,footer{display:flex;justify-content:space-between;font:11px ui-monospace,monospace;text-transform:uppercase;letter-spacing:.08em}header{padding-bottom:22px;border-bottom:1px solid color-mix(in oklch,var(--ink),transparent 70%)}.hero{display:grid;align-content:center;max-width:980px;padding-block:clamp(70px,13vw,150px)}.kicker{margin:0 0 24px;color:var(--muted);font:11px ui-monospace,monospace;text-transform:uppercase;letter-spacing:.1em}.kicker::before{content:'✦';color:var(--accent);margin-right:10px}h1{max-width:900px;margin:0;font-size:clamp(48px,9vw,132px);line-height:.88;letter-spacing:-.09em}h1 em{font-family:Georgia,serif;font-weight:400}p{max-width:580px;margin:34px 0 0;color:var(--muted);font-size:clamp(17px,2vw,22px)}a{display:inline-block;margin-top:38px;padding:14px 18px;background:var(--ink);color:var(--paper);text-decoration:none;font-weight:700}footer{padding-top:22px;color:var(--muted)}@media(max-width:640px){main{padding:20px 18px}.hero{padding-block:80px}h1{font-size:clamp(50px,16vw,88px)}footer span:last-child{display:none}}
  </style></head><body><main><header><span>Valoric / ${String(index + 1).padStart(2, '0')}</span><span>${direction.kicker}</span></header><section class="hero"><p class="kicker">${direction.layout}</p><h1>Make <em>${safeBrief}</em><br>easy to choose.</h1><p>A focused one-page system for teams who need the right decision to land before the next meeting.</p><a href="#proof">See the working →</a></section><footer><span>Fold / 01 — ${direction.name}</span><span>Generated in the free trial</span></footer></main></body></html>`
}

export async function POST(request: Request) {
  const body = await request.json() as TrialRequest
  const brief = body.brief?.trim()
  if (!brief) return NextResponse.json({ error: 'Brief is required' }, { status: 400 })

  const versions = directions.map((_, index) => ({
    versionIndex: index,
    html: createPage(brief, index),
    passed: true,
    failures: [],
  }))

  return NextResponse.json({
    brief,
    publicKey: 'trial',
    versions,
    summary: { total: versions.length, passed: versions.length, failed: 0 },
    mode: 'trial',
  })
}
