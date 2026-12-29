import Link from 'next/link'
import { ArrowLeft, TriangleAlert } from 'lucide-react'
import type { Game, GameControl } from '@/lib/games'
import { RodsquareGamePlayer } from './rodsquare-game-player'
import { RodsquareGameGallery } from './rodsquare-game-gallery'
import { SiteFooter, SiteHeader } from './rodsquare-store'
import storeStyles from './rodsquare-store.module.css'
import styles from './rodsquare-game-page.module.css'

function ControlRows({ controls }: { controls: GameControl[] }) {
  return (
    <dl className={styles.keys}>
      {controls.map((control) => (
        <div className={styles.keyRow} key={`${control.keys.join('-')}-${control.action}`}>
          <dt>
            {control.keys.map((key) => (
              <kbd key={key} className={styles.key}>
                {key}
              </kbd>
            ))}
          </dt>
          <dd>{control.action}</dd>
        </div>
      ))}
    </dl>
  )
}

export function RodsquareGamePage({ game }: { game: Game }) {
  return (
    <div className={storeStyles.storefront}>
      <a className={storeStyles.skipLink} href="#contenido">
        Saltar al contenido
      </a>
      <SiteHeader currentPage="games" />

      <main id="contenido" className={styles.main}>
        <div className={styles.inner}>
          <nav className={styles.crumbs} aria-label="Migas de pan">
            <Link href="/juegos/" className={styles.crumbLink}>
              <ArrowLeft aria-hidden="true" className={styles.crumbIcon} />
              Juegos
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{game.title}</span>
          </nav>

          <RodsquareGamePlayer game={game} />

          <section className={styles.info} aria-labelledby="game-title">
            <div className={styles.infoCopy}>
              <p className={styles.index}>Rodsquare / Juegos</p>
              <h1 id="game-title" className={styles.title}>
                {game.title}
              </h1>
              <p className={styles.meta}>
                {game.genre} · {game.players} · {game.duration}
              </p>
              {game.description.map((paragraph) => (
                <p className={styles.text} key={paragraph}>
                  {paragraph}
                </p>
              ))}

              <aside className={styles.warning} aria-label="Advertencia">
                <div className={styles.windowBar}>
                  <span>advertencia.txt</span>
                  <span aria-hidden="true">!</span>
                </div>
                <div className={styles.warningBody}>
                  <TriangleAlert aria-hidden="true" className={styles.warningIcon} />
                  <p>{game.warning}</p>
                </div>
              </aside>
            </div>

            <aside className={styles.controls} aria-labelledby="controls-title">
              <div className={styles.windowBar}>
                <span id="controls-title">controles.dat</span>
                <span aria-hidden="true">▮</span>
              </div>
              <div className={styles.controlsBody}>
                <ControlRows controls={game.controls} />
                <details className={styles.more}>
                  <summary>Más atajos</summary>
                  <ControlRows controls={game.extraControls} />
                </details>
                <p className={styles.touchNote}>{game.touchNote}</p>
              </div>
            </aside>
          </section>

          <RodsquareGameGallery title={game.title} screenshots={game.screenshots} />
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
