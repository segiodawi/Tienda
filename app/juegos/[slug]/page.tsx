import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RodsquareGamePage } from '@/components/rodsquare-game-page'
import { games, getGame } from '@/lib/games'

type GamePageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return games.map((game) => ({ slug: game.slug }))
}

export async function generateMetadata({ params }: GamePageProps): Promise<Metadata> {
  const { slug } = await params
  const game = getGame(slug)

  if (!game) {
    return {}
  }

  const description = game.description.join(' ')

  return {
    title: `${game.title} | Juegos | MEGACHIDO`,
    description,
    openGraph: {
      type: 'article',
      title: `${game.title} | Juegos`,
      description,
      images: [{ url: game.cover, width: 1260, height: 1000, alt: game.title }],
    },
  }
}

export default async function Page({ params }: GamePageProps) {
  const { slug } = await params
  const game = getGame(slug)

  if (!game) {
    notFound()
  }

  return <RodsquareGamePage game={game} />
}
