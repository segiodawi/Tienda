export type StoreProduct = {
  slug: string
  name: string
  shirtColor: 'black' | 'white'
  price: number
  frontImage: string
  backImage: string
  stickerImage: string
  backgroundVideo?: string
}

export const products: StoreProduct[] = [
  {
    slug: 'dragon',
    name: 'Dragón',
    shirtColor: 'black',
    price: 360,
    frontImage: '/products/DRAGON-300x300.png',
    backImage: '/products/atras1-300x300.png',
    stickerImage: '/products/sticker-rodsquare-12.jpg',
  },
  {
    slug: '01000011',
    name: '01000011',
    shirtColor: 'black',
    price: 360,
    frontImage: '/products/ciudad-300x300.png',
    backImage: '/products/atras1-300x300.png',
    stickerImage: '/products/sticker-rodsquare-06.jpg',
  },
  {
    slug: 'drink',
    name: 'Drink!',
    shirtColor: 'white',
    price: 360,
    frontImage: '/products/drink-2-300x300.png',
    backImage: '/products/atras1-blanco-300x300.png',
    stickerImage: '/products/sticker-rodsquare-09.jpg',
  },
  {
    slug: 'yoshimitsu',
    name: 'Yoshimitsu',
    shirtColor: 'black',
    price: 360,
    frontImage: '/products/yoshimitsu-300x300.png',
    backImage: '/products/yoshimitsu-2-300x300.png',
    stickerImage: '/products/sticker-rodsquare-01.jpg',
  },
  {
    slug: 'midnight-club',
    name: 'Midnight Club',
    shirtColor: 'black',
    price: 360,
    frontImage: '/products/midnight-club-3-300x300.png',
    backImage: '/products/midnight-club-3-2-300x300.png',
    stickerImage: '/products/sticker-rodsquare-02.jpg',
  },
  {
    slug: 'king',
    name: 'Armor King',
    shirtColor: 'black',
    price: 360,
    frontImage: '/products/king-1-300x300.png',
    backImage: '/products/king-2-300x300.png',
    stickerImage: '/products/sticker-rodsquare-03.jpg',
  },
  {
    slug: 'windows',
    name: 'Windows',
    shirtColor: 'white',
    price: 300,
    frontImage: '/products/windows-censurada-300x300.png',
    backImage: '/products/atras2-1-300x300.png',
    stickerImage: '/products/sticker-rodsquare-04.jpg',
    backgroundVideo: 'https://rodsquare.online/wp-content/uploads/2026/05/Windows.mp4',
  },
  {
    slug: 'the-maze',
    name: 'The Maze',
    shirtColor: 'black',
    price: 300,
    frontImage: '/products/exorcista-1-300x300.png',
    backImage: '/products/atras1-300x300.png',
    stickerImage: '/products/sticker-rodsquare-05.jpg',
    backgroundVideo: 'https://rodsquare.online/wp-content/uploads/2026/05/The-Maze.mp4',
  },
  {
    slug: 'smile-dog',
    name: 'Smile.Dog',
    shirtColor: 'black',
    price: 300,
    frontImage: '/products/smile.dog_-1-300x300.png',
    backImage: '/products/atras2-1-300x300.png',
    stickerImage: '/products/sticker-rodsquare-06.jpg',
    backgroundVideo: 'https://rodsquare.online/wp-content/uploads/2026/05/Smile.Dog-3.mp4',
  },
  {
    slug: 'go-to-sleep',
    name: 'GO TO SLEEP',
    shirtColor: 'black',
    price: 300,
    frontImage: '/products/go-to-sleep-4-300x300.png',
    backImage: '/products/atras1-300x300.png',
    stickerImage: '/products/sticker-rodsquare-07.jpg',
    backgroundVideo: 'https://rodsquare.online/wp-content/uploads/2026/05/Jeff.mp4',
  },
  {
    slug: 'rodsquare-online',
    name: 'MEGACHIDO',
    shirtColor: 'black',
    price: 300,
    frontImage: '/products/rodsquare-online-censored-300x300.png',
    backImage: '/products/atras1-300x300.png',
    stickerImage: '/products/sticker-rodsquare-08.jpg',
  },
  {
    slug: 'videos-chidos-negra',
    name: 'Videos chidos B',
    shirtColor: 'black',
    price: 300,
    frontImage: '/products/videos-chidos-b-1-300x300.png',
    backImage: '/products/atras1-300x300.png',
    stickerImage: '/products/sticker-rodsquare-09.jpg',
    backgroundVideo: 'https://rodsquare.online/wp-content/uploads/2026/02/Videos-Chidos-B-Fix.mp4',
  },
  {
    slug: 'tiburon',
    name: 'NW',
    shirtColor: 'white',
    price: 300,
    frontImage: '/products/NW-300x300.png',
    backImage: '/products/atras1-blanco-300x300.png',
    stickerImage: '/products/sticker-rodsquare-10.jpg',
    backgroundVideo: 'https://rodsquare.online/wp-content/uploads/2026/05/NW2222.mp4',
  },
  {
    slug: 'videos-chidos',
    name: 'Videos Chidos',
    shirtColor: 'black',
    price: 300,
    frontImage: '/products/videos-chidos-300x300.png',
    backImage: '/products/atras1-blanco-300x300.png',
    stickerImage: '/products/sticker-rodsquare-11.jpg',
    backgroundVideo: 'https://rodsquare.online/wp-content/uploads/2026/05/Videos-Chidos-21.mp4',
  },
]

export const featuredProductSlug = 'king'

export const giftStickerImages = Array.from(
  { length: 12 },
  (_, index) => `/products/sticker-rodsquare-${String(index + 1).padStart(2, '0')}.jpg`,
)

export function formatBob(price: number) {
  return new Intl.NumberFormat('es-BO', {
    style: 'currency',
    currency: 'BOB',
    minimumFractionDigits: 2,
  }).format(price)
}

export function productUrl(slug: string) {
  return `/producto/${slug}/`
}
