import { createHash, randomBytes } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { radioPreferences } from '@/lib/db/schema'
import { defaultPlaylistId, playlistIdFromUrl, validLogoUrl } from '@/lib/radio'

const cookieName = 'megachido_radio'
const tokenPattern = /^[a-f0-9]{64}$/
const visitorId = (token: string) => createHash('sha256').update(token).digest('hex')
const response = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const isSameOrigin = (request: NextRequest, origin: string) => {
  let originHost: string
  try { originHost = new URL(origin).host } catch { return false }
  const requestHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() || request.headers.get('host')
  return originHost === requestHost
}

export async function GET(request: NextRequest) {
  const current = request.cookies.get(cookieName)?.value
  const token = current && tokenPattern.test(current) ? current : randomBytes(32).toString('hex')
  try {
    const [preferences] = await db.select({ playlistId: radioPreferences.playlistId, logoUrl: radioPreferences.logoUrl }).from(radioPreferences).where(eq(radioPreferences.visitorId, visitorId(token)))
    const result = response(preferences ?? { playlistId: defaultPlaylistId, logoUrl: '' })
    if (token !== current) result.cookies.set(cookieName, token, { httpOnly: true, secure: true, sameSite: process.env.NODE_ENV === 'development' ? 'none' : 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 })
    return result
  } catch {
    return response({ error: 'No pudimos cargar tu radio.' }, 503)
  }
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(cookieName)?.value
  if (!token || !tokenPattern.test(token)) return response({ error: 'Recarga la página para configurar tu radio.' }, 401)
  const origin = request.headers.get('origin')
  if (!origin || !isSameOrigin(request, origin) || !request.headers.get('content-type')?.startsWith('application/json')) return response({ error: 'Solicitud inválida.' }, 403)
  if (Number(request.headers.get('content-length') ?? 0) > 220000) return response({ error: 'Solicitud demasiado grande.' }, 413)
  let body: unknown
  try {
    const text = await request.text()
    if (text.length > 220000) return response({ error: 'Solicitud demasiado grande.' }, 413)
    body = JSON.parse(text)
  } catch { return response({ error: 'Solicitud inválida.' }, 400) }
  if (!body || typeof body !== 'object') return response({ error: 'Solicitud inválida.' }, 400)
  const { playlistUrl, logoUrl } = body as { playlistUrl?: unknown; logoUrl?: unknown }
  if (typeof playlistUrl !== 'string' || playlistUrl.length > 2048 || typeof logoUrl !== 'string') return response({ error: 'Los datos no son válidos.' }, 400)
  const playlistId = playlistIdFromUrl(playlistUrl)
  const logo = logoUrl.trim()
  if (!playlistId || !validLogoUrl(logo)) return response({ error: 'Usa un enlace de playlist de YouTube y un logo válido.' }, 400)
  if (logo.startsWith('data:image/png;base64,')) {
    const image = Buffer.from(logo.slice('data:image/png;base64,'.length), 'base64')
    const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    if (image.length < 24 || image.length > 157500 || !image.subarray(0, 8).equals(pngSignature) || image.toString('ascii', 12, 16) !== 'IHDR' || image.readUInt32BE(16) > 192 || image.readUInt32BE(20) > 192 || image.readUInt32BE(16) === 0 || image.readUInt32BE(20) === 0) return response({ error: 'El archivo del logo no es válido.' }, 400)
  }
  try {
    const id = visitorId(token)
    await db.insert(radioPreferences).values({ visitorId: id, playlistId, logoUrl: logo }).onConflictDoUpdate({ target: radioPreferences.visitorId, set: { playlistId, logoUrl: logo, updatedAt: new Date() } })
    return response({ playlistId, logoUrl: logo })
  } catch {
    return response({ error: 'No pudimos guardar tu radio. Inténtalo de nuevo.' }, 503)
  }
}
