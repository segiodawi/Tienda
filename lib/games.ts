export type GameControl = {
  keys: string[]
  action: string
}

export type GameScreenshot = {
  src: string
  alt: string
}

export type Game = {
  slug: string
  title: string
  genre: string
  players: string
  duration: string
  description: string[]
  warning: string
  controls: GameControl[]
  extraControls: GameControl[]
  touchNote: string
  accent: string
  cover: string
  backdrop: string
  screenshots: GameScreenshot[]
  playSrc: string
}

export const games: Game[] = [
  {
    slug: 'osvaldo-te-empezo-a-seguir',
    title: 'Osvaldo te empezó a seguir',
    genre: 'Terror',
    players: 'Un jugador',
    duration: '20 minutos',
    description: [
      'En 2011 retuiteaste a un tipo en ojotas para reírte de él. Osvaldo no se olvidó.',
      'Tenés una noche y una ciudad entera para borrar seis retuits. Con cada uno que borrás, crece.',
    ],
    warning: 'Tiene destellos, sustos y ruidos fuertes. En la pausa hay una opción para bajar los destellos.',
    controls: [
      { keys: ['W', 'A', 'S', 'D'], action: 'Moverte y manejar' },
      { keys: ['Mouse'], action: 'Mirar' },
      { keys: ['E'], action: 'Usar, robar, subir y bajar del auto' },
      { keys: ['Shift'], action: 'Correr' },
      { keys: ['F'], action: 'Linterna' },
      { keys: ['T'], action: 'Celular' },
      { keys: ['M'], action: 'Mapa' },
      { keys: ['Esc', 'P'], action: 'Pausa y ajustes' },
    ],
    extraControls: [
      { keys: ['Q'], action: 'Tirar bengala' },
      { keys: ['G'], action: 'Antiácido' },
      { keys: ['R'], action: 'Radio' },
      { keys: ['H'], action: 'Bocina' },
      { keys: ['C'], action: 'Mirar atrás' },
      { keys: ['V'], action: 'Cámara del auto' },
      { keys: ['Espacio'], action: 'Freno de mano' },
    ],
    touchNote: 'En el celular aparecen controles táctiles en pantalla.',
    accent: '#e8120c',
    cover: '/juegos/osvaldo-te-empezo-a-seguir/cover.webp',
    backdrop: '/juegos/osvaldo-te-empezo-a-seguir/backdrop.webp',
    screenshots: [
      {
        src: '/juegos/osvaldo-te-empezo-a-seguir/captura-1.webp',
        alt: 'Las piernas gigantes de Osvaldo y su ojota roja cruzando una calle entre edificios.',
      },
      {
        src: '/juegos/osvaldo-te-empezo-a-seguir/captura-2.webp',
        alt: 'Un auto rojo de noche en una avenida vacía, visto desde el retrovisor.',
      },
      {
        src: '/juegos/osvaldo-te-empezo-a-seguir/captura-3.webp',
        alt: 'La cabeza gigante de Osvaldo asomando detrás de los edificios de una plaza vacía.',
      },
      {
        src: '/juegos/osvaldo-te-empezo-a-seguir/captura-4.webp',
        alt: 'Una sala interminable con filas de computadoras viejas y sillas.',
      },
      {
        src: '/juegos/osvaldo-te-empezo-a-seguir/captura-5.webp',
        alt: 'Un túnel de azulejos blancos con una línea roja y luces en el techo.',
      },
    ],
    playSrc: '/juegos/osvaldo-te-empezo-a-seguir/jugar.html',
  },
]

export function getGame(slug: string) {
  return games.find((game) => game.slug === slug)
}
