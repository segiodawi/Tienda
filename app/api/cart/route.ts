import { createHash, randomBytes } from 'node:crypto'
import { and, eq, sql } from 'drizzle-orm'
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cartItems } from '@/lib/db/schema'
import { products } from '@/lib/products'

const cookieName = 'megachido_cart'
const tokenPattern = /^[a-f0-9]{64}$/
const validSizes = new Set(['M', 'L', 'XL', 'XXL'])

function response(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

function userId(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

async function readCart(id: string) {
  const rows = await db.select().from(cartItems).where(eq(cartItems.userId, id)).orderBy(cartItems.createdAt)
  const items = rows.flatMap((row) => {
    const product = products.find((item) => item.slug === row.productSlug)
    return product ? [{ product, size: row.size, quantity: row.quantity }] : []
  })
  return { items, total: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0), count: items.reduce((sum, item) => sum + item.quantity, 0) }
}

export async function GET(request: NextRequest) {
  const current = request.cookies.get(cookieName)?.value
  const token = current && tokenPattern.test(current) ? current : randomBytes(32).toString('hex')
  try {
    const result = response(await readCart(userId(token)))
    if (token !== current) {
      result.cookies.set(cookieName, token, {
        httpOnly: true, secure: true, sameSite: process.env.NODE_ENV === 'development' ? 'none' : 'lax',
        path: '/', maxAge: 60 * 60 * 24 * 30,
      })
    }
    return result
  } catch {
    return response({ error: 'No pudimos cargar el carrito. Inténtalo de nuevo.' }, 503)
  }
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(cookieName)?.value
  if (!token || !tokenPattern.test(token)) return response({ error: 'Recarga la página para iniciar tu carrito.' }, 401)
  if (!request.headers.get('content-type')?.startsWith('application/json')) return response({ error: 'Solicitud inválida.' }, 400)

  let body: { action?: unknown; slug?: unknown; size?: unknown; quantity?: unknown }
  try {
    body = await request.json()
    if (!body || typeof body !== 'object') throw new Error('Invalid body')
  } catch {
    return response({ error: 'Solicitud inválida.' }, 400)
  }
  const { action, slug, size, quantity } = body
  if (!['add', 'set', 'remove'].includes(String(action)) || typeof slug !== 'string' || !products.some((product) => product.slug === slug) || typeof size !== 'string' || !validSizes.has(size)) {
    return response({ error: 'El producto o talle no es válido.' }, 400)
  }
  if (action !== 'remove' && (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > 20)) {
    return response({ error: 'Elige una cantidad entre 1 y 20.' }, 400)
  }
  const id = userId(token)
  const where = and(eq(cartItems.userId, id), eq(cartItems.productSlug, slug), eq(cartItems.size, size))
  try {
    if (action === 'remove') {
      await db.delete(cartItems).where(where)
    } else if (action === 'set') {
      await db.update(cartItems).set({ quantity: quantity as number }).where(where)
    } else {
      const updated = await db.insert(cartItems).values({ userId: id, productSlug: slug, size, quantity: quantity as number })
        .onConflictDoUpdate({
          target: [cartItems.userId, cartItems.productSlug, cartItems.size],
          set: { quantity: sql`${cartItems.quantity} + excluded.quantity` },
          setWhere: sql`${cartItems.quantity} + excluded.quantity <= 20`,
        }).returning({ quantity: cartItems.quantity })
      if (!updated.length) return response({ error: 'Puedes añadir hasta 20 unidades por modelo y talle.' }, 400)
    }
    return response(await readCart(id))
  } catch {
    return response({ error: 'No pudimos actualizar el carrito. Inténtalo de nuevo.' }, 503)
  }
}
