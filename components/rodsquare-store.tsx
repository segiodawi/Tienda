import Image from 'next/image'
import { ArrowUpRight, Menu, TriangleAlert } from 'lucide-react'
import { giftStickerImages, products } from '@/lib/products'
import { RodsquareCursor } from './rodsquare-cursor'
import { RodsquareNoiseCanvas } from './rodsquare-noise-canvas'
import { RodsquareScrollEffects } from './rodsquare-scroll-effects'
import { RodsquareViceScreenEffects } from './rodsquare-vice-screen-effects'
import { RodsquareProductCard } from './rodsquare-product-card'
import { RodsquareScrambleText } from './rodsquare-scramble-text'
import { RodsquareStickerGrid } from './rodsquare-sticker-grid'
import { RodsquareStickerAlertButton } from './rodsquare-sticker-alert-button'
import { RodsquareSpotlight } from './rodsquare-spotlight'
import { CartLink } from './cart-link'
import styles from './rodsquare-store.module.css'

const spotlightSlugs = [
  'videos-chidos',
  'smile-dog',
  'go-to-sleep',
  'the-maze',
  'windows',
  'videos-chidos-negra',
  'tiburon',
]

const tickerMessages = [
  'Stickers de regalo con cada polera',
  'Poleras oversize 20.1',
  'MEGACHIDO',
]

type SiteHeaderProps = {
  currentPage?: 'store' | 'customizer' | 'videos'
}

export function SiteHeader({ currentPage = 'store' }: SiteHeaderProps) {
  return (
    <>
      <RodsquareScrollEffects />
      <header className={styles.header} data-site-header>
        <nav
          className={`${styles.desktopNav} ${styles.desktopNavLeft}`}
          aria-label="Navegación principal, Tienda, Personalizar y Videos"
        >
          <a href="/#tienda" aria-current={currentPage === 'store' ? 'page' : undefined}>
            Tienda
          </a>
          <a href="/personalizar/" aria-current={currentPage === 'customizer' ? 'page' : undefined}>
            Personalizar
          </a>
          <a href="/videos" aria-current={currentPage === 'videos' ? 'page' : undefined}>
            Videos
          </a>
        </nav>

        <a className={styles.logo} href="/#inicio" aria-label="MEGACHIDO, volver al inicio">
          <Image src="/megachido-logo.png" alt="MEGACHIDO" width={300} height={65} className={styles.logoImage} />
        </a>

        <nav
          className={`${styles.desktopNav} ${styles.desktopNavRight}`}
          aria-label="Navegación principal, Stickers, Contacto y Carrito"
        >
          <a href="/#sticker-title">Stickers</a>
          <a href="mailto:contacto@megachido.com">Contacto</a>
          <CartLink />
        </nav>

        <details className={styles.mobileMenu}>
          <summary className={styles.menuTrigger} aria-label="Abrir menú">
            <Menu aria-hidden="true" className={styles.menuIcon} />
            <span className={styles.srOnly}>Menú</span>
          </summary>
          <nav className={styles.mobileNavLinks} aria-label="Navegación principal">
            <a href="/#tienda" aria-current={currentPage === 'store' ? 'page' : undefined}>
              Tienda
            </a>
            <a href="/personalizar/" aria-current={currentPage === 'customizer' ? 'page' : undefined}>
              Personalizar
            </a>
            <a href="/videos" aria-current={currentPage === 'videos' ? 'page' : undefined}>
              Videos
            </a>
            <a href="/#sticker-title">Stickers</a>
            <a href="mailto:contacto@megachido.com">Contacto</a>
            <CartLink />
          </nav>
        </details>
      </header>
    </>
  )
}

function Marquee({ items, tone }: { items: string[]; tone: 'ink' | 'red' }) {
  return (
    <div className={`${styles.marquee} ${tone === 'red' ? styles.marqueeRed : styles.marqueeInk}`} aria-hidden="true">
      <div className={styles.marqueeTrack}>
        {[0, 1].map((copy) => (
          <div className={styles.marqueeGroup} key={copy}>
            {items.map((item, index) => (
              <span className={styles.marqueeToken} key={`${copy}-${index}`}>
                {item}
                <span className={styles.marqueeMarker}>■</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function StickerGiftSection() {
  return (
    <section className={styles.stickerSection} aria-labelledby="sticker-title">
      <div className={styles.stickerSectionHeader}>
              <h2 id="sticker-title">
          <RodsquareScrambleText text="+ Stickers de regalo" delay={1800} interval={9200} />
        </h2>
        <aside
          className={styles.stickerNote}
          role="dialog"
          aria-label="Stickers de regalo incluidos"
        >
          <div className={styles.stickerWindowBar}>
            <span>megachido.exe</span>
            <span aria-hidden="true">×</span>
          </div>
          <div className={styles.stickerNoteBody}>
            <TriangleAlert aria-hidden="true" className={styles.warningIcon} />
            <p>
              Cada polera viene con <strong>stickers de regalo.</strong>
            </p>
          </div>
          <RodsquareStickerAlertButton />
        </aside>
      </div>
      <div className={styles.stickerWall}>
        <RodsquareStickerGrid images={giftStickerImages} />
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className={styles.footer} id="contacto">
      <a className={styles.footerLogo} href="/#inicio" aria-label="MEGACHIDO, volver al inicio">
        <Image src="/megachido-logo.png" alt="MEGACHIDO" width={300} height={65} className={styles.logoImage} />
      </a>
      <p className={styles.footerCaption}>Poleras oversize 20.1</p>
      <a className={styles.footerContact} href="mailto:contacto@megachido.com">
        Contacto <ArrowUpRight aria-hidden="true" className={styles.actionIcon} />
      </a>
      <span className={styles.footerCopyright}>© 2026 MEGACHIDO</span>
    </footer>
  )
}

export function RodsquareProductEffects() {
  return (
    <>
      <div className={styles.crtOverlay} aria-hidden="true">
        <RodsquareNoiseCanvas className={styles.crtNoise} />
        <span className={styles.crtAberration} />
        <span className={styles.crtTracking} />
      </div>
      <RodsquareCursor />
      <RodsquareViceScreenEffects />
    </>
  )
}

export function RodsquareStore() {
  const spotlightProducts = spotlightSlugs.flatMap((slug) => {
    const product = products.find((item) => item.slug === slug)
    return product ? [product] : []
  })

  return (
    <div className={styles.storefront}>
      <a className={styles.skipLink} href="#contenido">
        Saltar al contenido
      </a>
      <SiteHeader />

      <main id="contenido">
        <section className={styles.hero} id="inicio" aria-labelledby="hero-title">
          <video
            className={styles.heroVideo}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-UdvBYEkexmPAhkEdr3AX4lS6FBaEFG.png"
            aria-hidden="true"
          >
            <source src="https://rodsquare.online/wp-content/uploads/2026/05/Videos-Chidos-21.mp4" type="video/mp4" />
          </video>
          <div className={styles.heroTexture} aria-hidden="true" />
          <div className={styles.heroFloaters} aria-hidden="true">
            {products.slice(0, 8).map((product, index) => (
              <Image
                key={product.slug}
                src={product.frontImage}
                alt=""
                width={300}
                height={300}
                style={{ '--floater-delay': `${index * -2.8}s`, '--floater-duration': `${18 + (index % 4) * 4}s` } as React.CSSProperties}
              />
            ))}
          </div>
          <h1 className={styles.heroTitle} id="hero-title">
            <RodsquareScrambleText text="POLERAS OVERSIZE" delay={1200} interval={7600} />
            <span className={styles.heroEdition}>20.1</span>
          </h1>
        </section>

        <div className={styles.marquees}>
          <p className={styles.srOnly}>
            Diseños disponibles: {products.map((product) => product.name).join(', ')}.
          </p>
          <Marquee items={products.map((product) => product.name)} tone="ink" />
          <Marquee items={tickerMessages} tone="red" />
        </div>

        <section className={styles.catalog} id="tienda" aria-labelledby="catalog-title">
          <h2 className={styles.srOnly} id="catalog-title">
            Poleras oversize 20.1
          </h2>
          <div className={styles.catalogFloaters} aria-hidden="true">
            {Array.from({ length: 14 }, (_, index) => {
              const product = products[index % products.length]
              return (
                <Image
                  key={`catalog-floater-${product.slug}-${index}`}
                  src={product.frontImage}
                  alt=""
                  width={220}
                  height={260}
                  className={styles.catalogFloater}
                  style={{
                    '--floater-left': `${6 + ((index * 17) % 88)}%`,
                    '--floater-size': `${60 + ((index * 29) % 121)}px`,
                    '--floater-duration': `${18 + ((index * 7) % 23)}s`,
                    '--floater-delay': `${-((index * 3.7) % 31)}s`,
                  } as React.CSSProperties}
                />
              )
            })}
          </div>
          <div className={styles.productGrid}>
            {products.map((product, index) => (
              <RodsquareProductCard
                key={product.slug}
                product={product}
                priority={index < 4}
                scrambleIndex={index}
                glowIndex={products
                  .slice(0, index)
                  .filter((previousProduct) => previousProduct.shirtColor === 'black').length}
              />
            ))}
          </div>
        </section>

        <StickerGiftSection />

        <section className={styles.spotlightStack} aria-label="Diseños destacados">
          {spotlightProducts.map((product, index) => (
            <RodsquareSpotlight product={product} index={index} key={product.slug} />
          ))}
        </section>
      </main>

      <SiteFooter />
      <RodsquareProductEffects />
    </div>
  )
}
