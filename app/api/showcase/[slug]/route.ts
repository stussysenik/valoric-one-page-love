import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { apps } from '@/lib/db/schema'

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params

  const rows = await db.select().from(apps).where(eq(apps.slug, slug)).limit(1)
  const app = rows[0]

  if (!app || app.status !== 'deployed') {
    return new NextResponse('Not found', { status: 404 })
  }

  return new NextResponse(app.html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  })
}
