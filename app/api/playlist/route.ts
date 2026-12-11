import { NextRequest, NextResponse } from 'next/server'

const PLAYLIST_ID = 'PLnBnYNTQGz3IOOzLMBYLnk1KORCAkWAXF'
const PAGES_PER_BATCH = 4

type PlaylistItem = {
  snippet?: { title?: string; resourceId?: { videoId?: string } }
  contentDetails?: { videoId?: string }
}

type YouTubeResponse = {
  items?: PlaylistItem[]
  nextPageToken?: string
  pageInfo?: { totalResults?: number }
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey) return NextResponse.json({ error: 'La playlist no está configurada.' }, { status: 503 })

  let cursor = request.nextUrl.searchParams.get('cursor') || ''
  if (cursor && !/^[a-zA-Z0-9_=-]{1,512}$/.test(cursor)) {
    return NextResponse.json({ error: 'Página no válida.' }, { status: 400 })
  }

  const videos: { id: string; title: string; available: boolean }[] = []
  let total = 0
  try {
    for (let page = 0; page < PAGES_PER_BATCH; page++) {
      const url = new URL('https://www.googleapis.com/youtube/v3/playlistItems')
      url.searchParams.set('part', 'snippet,contentDetails')
      url.searchParams.set('playlistId', PLAYLIST_ID)
      url.searchParams.set('maxResults', '50')
      if (cursor) url.searchParams.set('pageToken', cursor)
      const response = await fetch(url, {
        headers: { 'x-goog-api-key': apiKey },
        next: { revalidate: 3600 },
      })
      if (!response.ok) return NextResponse.json({ error: 'No se pudo cargar la playlist de YouTube.' }, { status: 502 })
      const data = (await response.json()) as YouTubeResponse
      total = data.pageInfo?.totalResults ?? total
      for (const item of data.items ?? []) {
        const id = item.contentDetails?.videoId ?? item.snippet?.resourceId?.videoId
        if (!id) continue
        const title = item.snippet?.title || 'Video sin título'
        videos.push({ id, title, available: title !== 'Private video' && title !== 'Deleted video' })
      }
      cursor = data.nextPageToken ?? ''
      if (!cursor) break
    }
    return NextResponse.json({ videos, total, nextCursor: cursor || null })
  } catch {
    return NextResponse.json({ error: 'No se pudo conectar con YouTube.' }, { status: 502 })
  }
}
