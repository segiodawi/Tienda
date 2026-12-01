import { randomUUID } from 'node:crypto'
import { and, eq, sql } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { products } from '@/lib/products'
import { db } from '@/lib/db'
import { designLikes } from '@/lib/db/schema'

const visitorCookieName = 'megachido_design_visitor'
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const validDesignSlugs = new Set(products.map((product) => product.slug))

async function readLikes(userId: string) {
  const [counts, visitorLikes] = await Promise.all([
    db
      .select({ slug: designLikes.designSlug, count: sql<number>`count(*)::int` })
      .from(designLikes)
      .groupBy(designLikes.designSlug),
    db
      .select({ slug: designLikes.designSlug })
      .from(designLikes)
      .where(eq(designLikes.userId, userId)),
  ])

  const countBySlug = new Map(counts.map(({ slug, count }) => [slug, Number(count)]))
  const likedSlugs = new Set(visitorLikes.map(({ slug }) => slug))

  return Object.fromEntries(
    products.map((product) => [
      product.slug,
      {
        count: countBySlug.get(product.slug) ?? 0,
        liked: likedSlugs.has(product.slug),
      },
    ]),
  )
}

function jsonResponse(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  })
}

export async function GET() {
  const cookieStore = await cookies()
  const storedVisitorId = cookieStore.get(visitorCookieName)?.value
  const visitorId = storedVisitorId && uuidPattern.test(storedVisitorId) ? storedVisitorId : randomUUID()
  const response = jsonResponse({ likes: await readLikes(visitorId) })

  if (visitorId !== storedVisitorId) {
    response.cookies.set(visitorCookieName, visitorId, {
      httpOnly: true,
      secure: true,
      sameSite: process.env.NODE_ENV === 'development' ? 'none' : 'lax',
      maxAge: 60 * 60 * 24 * 365,
      path: '/',
    })
  }

  return response
}

export async function POST(request: NextRequest) {
  const cookieStore = await cookies()
  const userId = cookieStore.get(visitorCookieName)?.value

  if (!userId || !uuidPattern.test(userId)) {
    return jsonResponse({ error: 'Recarga la página para iniciar tu sesión de favoritos.' }, 401)
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return jsonResponse({ error: 'La solicitud no tiene un formato válido.' }, 400)
  }

  if (!body || typeof body !== 'object') {
    return jsonResponse({ error: 'La solicitud no tiene un formato válido.' }, 400)
  }

  const { slug, liked } = body as { slug?: unknown; liked?: unknown }
  if (typeof slug !== 'string' || !validDesignSlugs.has(slug) || typeof liked !== 'boolean') {
    return jsonResponse({ error: 'El diseño seleccionado no es válido.' }, 400)
  }

  if (liked) {
    await db.insert(designLikes).values({ designSlug: slug, userId }).onConflictDoNothing()
  } else {
    await db
      .delete(designLikes)
      .where(and(eq(designLikes.designSlug, slug), eq(designLikes.userId, userId)))
  }

  return jsonResponse({ likes: await readLikes(userId) })
}
