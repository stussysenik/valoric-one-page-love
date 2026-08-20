// ============================================================
// Valoric Generation API — Parallel Multi-Version Generation
// One prompt → N versions simultaneously → gates → signed output
// ============================================================

import OpenAI from 'openai'
import { buildGolemPrompt } from '@/lib/golem-prompt'
import { runAllGates, failures, allPassed } from '@/lib/gates'
import { createSignedDocument, getPublicKey, signDeployment } from '@/lib/crypto'
import { AppId, BriefHash, IrHash, HtmlHash } from '@/lib/types'
import { createRegistry, RegistryEntry } from '@/lib/registry'
import { auth } from '@/lib/auth'
import { canGenerate, recordGeneration } from '@/lib/usage'
export const runtime = 'nodejs'
export const maxDuration = 120
export const dynamic = 'force-dynamic'

function getModelClient(): OpenAI {
  const apiKey = process.env.CEREBRAS_API_KEY || process.env.OPENAI_API_KEY
  if (!apiKey) {
    throw new Error('CEREBRAS_API_KEY or OPENAI_API_KEY is not set')
  }
  return new OpenAI({
    apiKey,
    baseURL: process.env.CEREBRAS_API_KEY ? 'https://api.cerebras.ai/v1' : undefined,
  })
}

function getModel(): string {
  return process.env.CEREBRAS_API_KEY ? (process.env.CEREBRAS_MODEL || 'llama-3.3-70b') : 'gpt-4o'
}

const NUM_VERSIONS = 6

type GenerationRequest = {
  brief: string
}

type VersionResult = {
  versionIndex: number
  html: string
  passed: boolean
  failures: Array<{ rule: string; path: string; msg: string }>
  document?: {
    appId: string
    url: string
    signature: string
    publicKey: string
    generatedAt: number
  }
}

type GenerationResponse = {
  brief: string
  publicKey: string
  versions: VersionResult[]
  summary: {
    total: number
    passed: number
    failed: number
  }
}

export async function POST(req: Request): Promise<Response> {
  try {
    const body: GenerationRequest = await req.json()
    const { brief } = body

    if (!brief || brief.trim().length === 0) {
      return Response.json({ error: 'Brief is required' }, { status: 400 })
    }

    // Authenticate
    const session = await auth()
    if (!session?.user) {
      return Response.json({ error: 'Sign in to generate.', authRequired: true }, { status: 401 })
    }

    // Enforce usage limits
    const check = await canGenerate(session.user.id)
    if (!check.allowed) {
      return Response.json({
        error: `You've used ${check.used}/${check.limit} generations this month. Upgrade to Pro for more.`,
        usageLimit: true,
        used: check.used,
        limit: check.limit,
        plan: check.plan,
      }, { status: 429 })
    }

    const briefHash = BriefHash(await sha256(brief))

    // Generate N versions IN PARALLEL
    const generationPromises = Array.from({ length: NUM_VERSIONS }, (_, i) =>
      generateVersion(brief, i, NUM_VERSIONS, briefHash, session.user.id, session.user.teamId)
    )

    const versions = await Promise.all(generationPromises)

    // Record usage (count this as one generation regardless of version count)
    await recordGeneration(session.user.id)

    const passed = versions.filter(v => v.passed).length

    const response: GenerationResponse = {
      brief,
      publicKey: getPublicKey(),
      versions,
      summary: {
        total: NUM_VERSIONS,
        passed,
        failed: NUM_VERSIONS - passed,
      },
    }

    return Response.json(response)
  } catch (error) {
    console.error('[valoric] Generation error:', error)
    return Response.json(
      { error: error instanceof Error ? error.message : 'Generation failed' },
      { status: 500 }
    )
  }
}

async function generateVersion(
  brief: string,
  versionIndex: number,
  totalVersions: number,
  briefHash: BriefHash,
  userId: string,
  teamId: string | null
): Promise<VersionResult> {
  try {
    // 1. Build the golem prompt for this variation
    const systemPrompt = buildGolemPrompt(brief, versionIndex, totalVersions)

    // 2. Call the LLM
    const completion = await getModelClient().chat.completions.create({
      model: getModel(),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Generate a landing page for: ${brief}` },
      ],
      temperature: 0.8,
      max_tokens: 8000,
    })

    const html = completion.choices[0]?.message?.content || ''

    // 3. Clean up: strip markdown fences if present
    const cleanHTML = stripMarkdownFences(html)

    // 4. Run gates
    const gateResults = runAllGates(cleanHTML)
    const gateFailures = failures(gateResults)
    const passed = allPassed(gateResults)

    const result: VersionResult = {
      versionIndex,
      html: cleanHTML,
      passed,
      failures: gateFailures.map(f => ({ rule: f.rule, path: f.path, msg: f.msg })),
    }

    // 5. If passed, sign and register
    if (passed) {
      const appId = AppId(crypto.randomUUID())
      const irJson = JSON.stringify({ version: 0, brief, variation: versionIndex })
      const doc = createSignedDocument(irJson, cleanHTML)

      // Register the app
      const registry = createRegistry()
      const url = `https://${appId}.valoric.app`
      const entry: RegistryEntry = {
        appId,
        userId,
        teamId,
        brief,
        briefHash,
        irHash: IrHash(await sha256(irJson)),
        htmlHash: HtmlHash(await sha256(cleanHTML)),
        signature: doc.signature,
        slug: null,
        html: cleanHTML,
        status: 'draft',
        url,
        createdAt: Date.now(),
      }
      await registry.set(entry)

      // Sign the deployment
      const deploymentSig = signDeployment({
        appId,
        url,
        htmlHash: entry.htmlHash,
        timestamp: entry.createdAt,
      })

      result.document = {
        appId,
        url,
        signature: deploymentSig,
        publicKey: doc.publicKey,
        generatedAt: doc.generatedAt,
      }
    }

    return result
  } catch (error) {
    console.error(`[valoric] Version ${versionIndex} error:`, error)
    return {
      versionIndex,
      html: '',
      passed: false,
      failures: [{
        rule: 'generation_error',
        path: 'llm',
        msg: error instanceof Error ? error.message : 'Unknown error during generation',
      }],
    }
  }
}

function stripMarkdownFences(html: string): string {
  let result = html.trim()
  // Strip ```html ... ``` fences
  if (result.startsWith('```')) {
    result = result.replace(/^```(?:html)?\s*\n?/, '')
    result = result.replace(/\n?```\s*$/, '')
  }
  return result.trim()
}

async function sha256(input: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(input)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}
