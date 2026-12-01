'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Heart } from 'lucide-react'
import useSWR from 'swr'
import { products, productUrl } from '@/lib/products'
import styles from './rodsquare-design-gallery.module.css'

type LikeSummary = { count: number; liked: boolean }
type LikesResponse = { likes: Record<string, LikeSummary> }

async function fetchLikes(url: string): Promise<LikesResponse> {
  const response = await fetch(url)
  if (!response.ok) throw new Error('No se pudo cargar la colección')
  return response.json()
}

export function RodsquareDesignGallery() {
  const { data, error, isLoading, mutate } = useSWR<LikesResponse>('/api/designs/likes', fetchLikes, {
    revalidateOnFocus: false,
  })
  const [pendingSlug, setPendingSlug] = useState<string | null>(null)
  const [actionError, setActionError] = useState('')

  const toggleLike = async (slug: string) => {
    const current = data?.likes[slug]
    if (!current || pendingSlug) return

    setPendingSlug(slug)
    setActionError('')

    try {
      const response = await fetch('/api/designs/likes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, liked: !current.liked }),
      })

      if (!response.ok) throw new Error('No se pudo actualizar el me gusta')
      await mutate(await response.json(), false)
    } catch {
      setActionError('No se pudo guardar tu me gusta. Intenta de nuevo.')
    } finally {
      setPendingSlug(null)
    }
  }

  return (
    <section className={styles.gallery} aria-labelledby="design-gallery-title">
      <header className={styles.galleryHeader}>
        <div>
          <p className={styles.kicker}><span aria-hidden="true">■</span> 02 / ARCHIVO DE DISEÑOS</p>
          <h2 className={styles.title} id="design-gallery-title">Todas las creaciones<span>.</span></h2>
        </div>
        <p className={styles.description}>
          Explora los {products.length} diseños de la colección y dale me gusta a tus favoritos.
        </p>
      </header>

      {error ? (
        <p className={styles.statusMessage} role="status">
          No pudimos conectar con la colección de favoritos. Recarga la página para intentarlo otra vez.
        </p>
      ) : null}
      {actionError ? <p className={styles.errorMessage} role="alert">{actionError}</p> : null}

      <ul className={styles.grid} aria-label="Diseños disponibles">
        {products.map((product, index) => {
          const like = data?.likes[product.slug]
          const isPending = pendingSlug === product.slug

          return (
            <li className={styles.card} key={product.slug}>
              <Link className={styles.artLink} href={productUrl(product.slug)} aria-label={`Ver diseño ${product.name}`}>
                <div className={styles.artwork}>
                  <Image
                    className={styles.productImage}
                    src={product.frontImage}
                    alt={`${product.name}, diseño en polera ${product.shirtColor === 'black' ? 'negra' : 'blanca'}`}
                    fill
                    sizes="(max-width: 380px) 100vw, (max-width: 560px) 48vw, (max-width: 860px) 31vw, 23vw"
                  />
                  <span className={styles.artIndex}>MC—{String(index + 1).padStart(2, '0')}</span>
                  <span className={styles.artColor}>{product.shirtColor === 'black' ? 'NEGRA' : 'BLANCA'} / 20.1</span>
                </div>
                <span className={styles.cardTitle}>{product.name}</span>
                <span className={styles.viewLink}>VER DISEÑO <ArrowUpRight aria-hidden="true" /></span>
              </Link>

              <button
                className={`${styles.likeButton} ${like?.liked ? styles.likeButtonActive : ''}`}
                type="button"
                aria-label={`${like?.liked ? 'Quitar me gusta a' : 'Dar me gusta a'} ${product.name}. ${like?.count ?? 0} me gusta.`}
                aria-pressed={like?.liked ?? false}
                aria-busy={isPending}
                disabled={!like || isLoading || pendingSlug !== null || Boolean(error)}
                onClick={() => void toggleLike(product.slug)}
              >
                <Heart aria-hidden="true" fill={like?.liked ? 'currentColor' : 'none'} />
                <span>{like ? new Intl.NumberFormat('es-BO').format(like.count) : '—'}</span>
                <span className={styles.likeLabel}>ME GUSTA</span>
              </button>
            </li>
          )
        })}
      </ul>

      {isLoading ? <p className={styles.statusMessage} role="status">Cargando favoritos…</p> : null}
      <p className={styles.privacyNote}>Tus favoritos quedan guardados en este navegador.</p>
    </section>
  )
}
