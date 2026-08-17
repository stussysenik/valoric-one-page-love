// ============================================================
// Valoric Deploy — Deploy a generated app to a custom slug
// POST /api/deploy → { url, slug }
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { apps } from '@/lib/db/schema'
import { recordDeployment } from '@/lib/usage'

const SLUG_REGEX = /^[a-z0-9-]{3,64}$/

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Sign in to deploy.' }, { status: 401 })
    }

    const body = await req.json()
    const { appId, slug: requestedSlug } = body

    if (!appId) {
      return NextResponse.json({ error: 'appId is required.' }, { status: 400 })
    }

    // Verify the app belongs to the user
    const appRows = await db.select().from(apps).where(eq(apps.id, appId)).limit(1)
    const app = appRows[0]

    if (!app) {
      return NextResponse.json({ error: 'App not found.' }, { status: 404 })
    }

    if (app.userId !== session.user.id) {
      return NextResponse.json({ error: 'Not authorized.' }, { status: 403 })
    }

    // Determine slug
    let slug: string
    if (requestedSlug) {
      if (!SLUG_REGEX.test(requestedSlug)) {
        return NextResponse.json(
          { error: 'Slug must be 3-64 characters: lowercase letters, numbers, and hyphens only.' },
          { status: 400 }
        )
      }
      slug = requestedSlug
    } else {
      // Auto-generate a slug from the brief
      slug = generateSlug(app.brief)
    }

    // Check for duplicate slug (excluding this app)
    const existing = await db.select().from(apps).where(eq(apps.slug, slug)).limit(1)
    if (existing[0] && existing[0].id !== appId) {
      // Append a short suffix to make it unique
      slug = `${slug}-${nanoid(4)}`
    }

    const baseUrl = process.env.DEPLOY_BASE_URL || `https://${req.headers.get('host') || 'localhost:3000'}`
    const deployedUrl = `${baseUrl}/api/showcase/${slug}`

    // Update the app
    await db.update(apps).set({
      slug,
      status: 'deployed',
      deployedUrl,
      updatedAt: new Date(),
    }).where(eq(apps.id, appId))

    // Record deployment usage
    await recordDeployment(session.user.id)

    return NextResponse.json({ url: deployedUrl, slug })
  } catch (error) {
    console.error('[valoric] Deploy error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Deployment failed' },
      { status: 500 }
    )
  }
}

function generateSlug(brief: string): string {
  const base = brief
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)

  return base || `page-${nanoid(6)}`
}
