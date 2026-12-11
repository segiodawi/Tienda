import { RodsquareVideos } from './rodsquare-videos'
import { SiteFooter, SiteHeader } from './rodsquare-store'
import storeStyles from './rodsquare-store.module.css'
import styles from './rodsquare-videos-page.module.css'

export function RodsquareVideosPage() {
  return (
    <div className={storeStyles.storefront}>
      <a className={storeStyles.skipLink} href="#contenido">
        Saltar al contenido
      </a>
      <SiteHeader currentPage="videos" />

      <main id="contenido" className={styles.main}>
        <RodsquareVideos />
      </main>

      <SiteFooter />
    </div>
  )
}
