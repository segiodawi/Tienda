import { NextRequest, NextResponse } from 'next/server'

const somaFmStreams = new Set(['groovesalad', 'u80s', 'vaporwaves', 'indiepop', 'secretagent', 'beatblender', 'spacestation', 'reggae', 'thetrip', 'metal'])
const browserUserAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

export async function GET(request: NextRequest, { params }: { params: Promise<{ station: string }> }) {
  const { station } = await params
  if (!somaFmStreams.has(station)) return new NextResponse('Estación no disponible.', { status: 404 })

  try {
    // SomaFM rejects requests whose Referer is not somafm.com, so the stream is fetched server-side without one.
    const upstream = await fetch(`https://ice6.somafm.com/${station}-128-mp3`, {
      headers: { 'User-Agent': browserUserAgent, 'Icy-MetaData': '0' },
      cache: 'no-store',
      signal: request.signal,
    })
    if (!upstream.ok || !upstream.body) return new NextResponse('La estación no respondió.', { status: 502 })
    return new NextResponse(upstream.body, {
      headers: { 'Content-Type': upstream.headers.get('content-type') ?? 'audio/mpeg', 'Cache-Control': 'no-store' },
    })
  } catch {
    return new NextResponse('No se pudo conectar con la estación.', { status: 502 })
  }
}
