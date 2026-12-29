import Image from 'next/image'
import Link from 'next/link'
import { games } from '@/lib/games'
import { SiteFooter, SiteHeader } from './rodsquare-store'
import storeStyles from './rodsquare-store.module.css'
import styles from './rodsquare-games-page.module.css'

export function RodsquareGamesPage() {
  const featured = games[0]

  return (
    <div className={storeStyles.storefront}>
      <a className={storeStyles.skipLink} href="#contenido">
        Saltar al contenido
      </a>
      <SiteHeader currentPage="games" />

      <main id="contenido" className={styles.page} style={{ '--j': featured.accent } as React.CSSProperties}>
        <section className={styles.hero} aria-labelledby="juego-destacado">
          <div className={styles.heroBg} aria-hidden="true">
            <Image
              src={featured.backdrop}
              alt=""
              fill
              priority
              sizes="100vw"
              className={styles.heroBgImage}
            />
          </div>

          <div className={styles.heroInner}>
            <Link
              className={styles.cover}
              href={`/juegos/${featured.slug}/`}
              aria-label={`Jugar ${featured.title}`}
            >
              <Image
                src={featured.cover}
                alt=""
                width={1260}
                height={1000}
                priority
                sizes="(min-width: 761px) 380px, 92vw"
                className={styles.coverImage}
              />
            </Link>

            <div className={styles.heroInfo}>
              <h1 id="juego-destacado">{featured.title}</h1>
              <p className={styles.meta}>
                {featured.genre} · {featured.players} · {featured.duration}
              </p>
              <div className={styles.actions}>
                <Link className={`${styles.btn} ${styles.btnPlay}`} href={`/juegos/${featured.slug}/`}>
                  <span>Jugar</span>
                  <small>En el navegador</small>
                </Link>
                <a className={styles.btn} href="#capturas">
                  <span>Capturas</span>
                  <small>{featured.screenshots.length} imágenes</small>
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.shots} id="capturas" aria-label={`Capturas de ${featured.title}`}>
          {featured.screenshots.map((shot) => (
            <Link
              className={styles.shotLink}
              href={`/juegos/${featured.slug}/`}
              key={shot.src}
              aria-label={`${shot.alt} Ir a ${featured.title}`}
            >
              <Image
                src={shot.src}
                alt=""
                width={1600}
                height={900}
                sizes="(min-width: 761px) 33vw, 82vw"
                className={styles.shotImage}
              />
            </Link>
          ))}
        </section>

        <section className={styles.library} aria-label="Todos los juegos">
          {games.map((game) => (
            <article
              className={styles.card}
              key={game.slug}
              style={{ '--j': game.accent } as React.CSSProperties}
            >
              <Link className={styles.cover} href={`/juegos/${game.slug}/`} aria-label={`Jugar ${game.title}`}>
                <Image
                  src={game.cover}
                  alt=""
                  width={1260}
                  height={1000}
                  sizes="(min-width: 1360px) 270px, (min-width: 640px) 30vw, 90vw"
                  className={styles.coverImage}
                />
              </Link>
              <h2 className={styles.cardTitle}>
                <Link href={`/juegos/${game.slug}/`}>{game.title}</Link>
              </h2>
              <p className={styles.cardMeta}>
                {game.genre} · {game.players} · {game.duration}
              </p>
            </article>
          ))}
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
