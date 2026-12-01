'use client'

import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from 'react'
import { ArrowUpRight, RotateCcw, Upload } from 'lucide-react'
import { RodsquareProductEffects, SiteFooter, SiteHeader } from '@/components/rodsquare-store'
import { RodsquareDesignGallery } from '@/components/rodsquare-design-gallery'
import storeStyles from '@/components/rodsquare-store.module.css'
import styles from './rodsquare-customizer.module.css'

type ShirtColor = 'negra' | 'blanca'
type DesignMode = 'texto' | 'imagen'
type PrintPosition = 'pecho' | 'centro'
type PrintFont = 'pixel' | 'sans' | 'serif'

type Artwork = {
  name: string
  url: string
}

const shirtColors: { id: ShirtColor; label: string; hex: string }[] = [
  { id: 'negra', label: 'Negra', hex: '#141414' },
  { id: 'blanca', label: 'Blanca', hex: '#e9e7e1' },
]

const printColors = [
  { label: 'Hueso', hex: '#f4f0e8' },
  { label: 'Rojo', hex: '#f00d2e' },
  { label: 'Cian', hex: '#00e4e8' },
  { label: 'Negro', hex: '#101010' },
]

const fontOptions: { id: PrintFont; label: string; family: string }[] = [
  { id: 'pixel', label: 'Pixel', family: "'VT323', 'Courier New', monospace" },
  { id: 'sans', label: 'Sans', family: 'Arial, Helvetica, sans-serif' },
  { id: 'serif', label: 'Serif', family: 'Georgia, serif' },
]

const sizes = ['M', 'L', 'XL', 'XXL'] as const
const teeSource = '/images/custom-tee-source.png'

export function RodsquareCustomizer() {
  const [shirtColor, setShirtColor] = useState<ShirtColor>('blanca')
  const [size, setSize] = useState<(typeof sizes)[number]>('L')
  const [quantity, setQuantity] = useState(1)
  const [designMode, setDesignMode] = useState<DesignMode>('texto')
  const [designText, setDesignText] = useState('TU DISEÑO')
  const [printColor, setPrintColor] = useState(printColors[1].hex)
  const [printFont, setPrintFont] = useState<PrintFont>('pixel')
  const [printSize, setPrintSize] = useState(20)
  const [printPosition, setPrintPosition] = useState<PrintPosition>('centro')
  const [artwork, setArtwork] = useState<Artwork | null>(null)
  const [artworkError, setArtworkError] = useState('')
  const [shirtImage, setShirtImage] = useState('')
  const [shirtImageError, setShirtImageError] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const artworkUrlRef = useRef<string | null>(null)

  useEffect(() => {
    let isMounted = true
    const source = new window.Image()
    source.crossOrigin = 'anonymous'
    source.onload = () => {
      if (!isMounted) return
      const canvas = document.createElement('canvas')
      canvas.width = source.naturalWidth
      canvas.height = source.naturalHeight
      const context = canvas.getContext('2d', { willReadFrequently: true })
      if (!context) {
        setShirtImageError(true)
        return
      }

      context.drawImage(source, 0, 0)
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
      const pixels = imageData.data

      for (let index = 0; index < pixels.length; index += 4) {
        const red = pixels[index]
        const green = pixels[index + 1]
        const blue = pixels[index + 2]
        const colorKeyDifference = Math.max(0, green - Math.max(red, blue))
        if (colorKeyDifference === 0) continue

        const alpha = Math.max(0, 255 - colorKeyDifference)
        if (alpha === 0) {
          pixels[index] = 0
          pixels[index + 1] = 0
          pixels[index + 2] = 0
          pixels[index + 3] = 0
          continue
        }

        pixels[index] = Math.min(255, Math.round((red * 255) / alpha))
        pixels[index + 1] = Math.min(255, Math.max(0, Math.round((green * 255 - 255 * (255 - alpha)) / alpha)))
        pixels[index + 2] = Math.min(255, Math.round((blue * 255) / alpha))
        pixels[index + 3] = alpha
      }

      context.putImageData(imageData, 0, 0)
      setShirtImage(canvas.toDataURL('image/png'))
    }
    source.onerror = () => {
      if (isMounted) setShirtImageError(true)
    }
    source.src = teeSource

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(
    () => () => {
      if (artworkUrlRef.current) URL.revokeObjectURL(artworkUrlRef.current)
    },
    [],
  )

  const handleArtworkChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    setArtworkError('')
    if (!file) return

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setArtworkError('Elige un archivo PNG, JPG o WEBP.')
      event.currentTarget.value = ''
      return
    }

    if (file.size > 8 * 1024 * 1024) {
      setArtworkError('El archivo debe pesar menos de 8 MB.')
      event.currentTarget.value = ''
      return
    }

    if (artworkUrlRef.current) URL.revokeObjectURL(artworkUrlRef.current)
    const url = URL.createObjectURL(file)
    artworkUrlRef.current = url
    setArtwork({ name: file.name, url })
  }

  const resetDesign = () => {
    if (artworkUrlRef.current) URL.revokeObjectURL(artworkUrlRef.current)
    artworkUrlRef.current = null
    if (fileInputRef.current) fileInputRef.current.value = ''
    setShirtColor('blanca')
    setSize('L')
    setQuantity(1)
    setDesignMode('texto')
    setDesignText('TU DISEÑO')
    setPrintColor(printColors[1].hex)
    setPrintFont('pixel')
    setPrintSize(20)
    setPrintPosition('centro')
    setArtwork(null)
    setArtworkError('')
  }

  const selectedShirt = shirtColors.find((color) => color.id === shirtColor) ?? shirtColors[1]
  const selectedFont = fontOptions.find((font) => font.id === printFont) ?? fontOptions[0]
  const mailBody = [
    'Hola MEGACHIDO, quiero cotizar una polera personalizada:',
    `- Color de polera: ${selectedShirt.label}`,
    `- Talla: ${size}`,
    `- Cantidad: ${quantity}`,
    `- Estampado: ${designMode === 'texto' ? `texto “${designText || 'sin texto'}”` : `archivo ${artwork?.name ?? '(lo adjuntaré al correo)'}`}`,
    `- Ubicación: ${printPosition === 'pecho' ? 'pecho' : 'centro'}`,
    designMode === 'imagen' && artwork ? '- Voy a adjuntar mi archivo al correo.' : '',
  ]
    .filter(Boolean)
    .join('\n')
  const quoteHref = `mailto:contacto@megachido.com?subject=${encodeURIComponent('Cotización de polera personalizada')}&body=${encodeURIComponent(mailBody)}`

  return (
    <div className={`${storeStyles.storefront} ${styles.page}`}>
      <a className={storeStyles.skipLink} href="#personalizador">
        Saltar al contenido
      </a>
      <SiteHeader currentPage="customizer" />

      <main id="personalizador" className={styles.content}>
        <header className={styles.intro}>
          <p className={styles.kicker}><span aria-hidden="true">■</span> TALLER MEGACHIDO / PERSONALIZACIÓN</p>
          <div className={styles.introRow}>
            <h1 className={styles.title}>Tu idea.<br /><span>Tu polera.</span></h1>
            <p className={styles.description}>
              Elige la base, arma tu estampado y mira cómo queda. Después te enviamos una cotización antes de imprimir.
            </p>
          </div>
        </header>

        <section className={styles.workspace} aria-label="Diseñador de poleras">
          <figure className={styles.previewPanel}>
            <div className={styles.previewHeader}>
              <div className={styles.previewHeading}>
                <span className={styles.previewDot} aria-hidden="true" />
                <span>VISTA PREVIA</span>
              </div>
              <span className={styles.previewView}>FRENTE / 01</span>
            </div>

            <div
              className={styles.previewStage}
              role="img"
              aria-label={`Polera ${selectedShirt.label.toLowerCase()}, talla ${size}, con ${designMode === 'texto' ? `el texto ${designText || 'vacío'}` : artwork ? `el diseño ${artwork.name}` : 'un estampado pendiente'}`}
            >
              {shirtImageError ? (
                <div className={styles.previewLoading} role="status">Vista previa no disponible</div>
              ) : shirtImage ? (
                <div className={styles.teeCanvas} aria-hidden="true">
                  <div
                    className={styles.teeColorLayer}
                    style={{
                      backgroundColor: selectedShirt.hex,
                      maskImage: `url("${shirtImage}")`,
                      WebkitMaskImage: `url("${shirtImage}")`,
                    } as CSSProperties}
                  />
                  <img className={styles.teeTexture} src={shirtImage} alt="" />
                  <img className={styles.teeHighlights} src={shirtImage} alt="" />
                  <div
                    className={styles.printArea}
                    style={{ top: printPosition === 'pecho' ? '39%' : '49%' }}
                  >
                    {designMode === 'texto' ? (
                      <span
                        className={styles.printText}
                        style={{ color: printColor, fontFamily: selectedFont.family, fontSize: `${printSize}px` }}
                      >
                        {designText || 'TU DISEÑO'}
                      </span>
                    ) : artwork ? (
                      <img className={styles.artworkPreview} src={artwork.url} alt="" />
                    ) : (
                      <span className={styles.emptyPrint}>TU ARTE<br />AQUÍ</span>
                    )}
                  </div>
                </div>
              ) : (
                <div className={styles.previewLoading} role="status">Preparando la vista previa…</div>
              )}
              <span className={styles.stageCoordinates} aria-hidden="true">MC—01 / 20.1</span>
              <span className={styles.stageCrosshair} aria-hidden="true">+</span>
            </div>

            <figcaption className={styles.previewCaption}>
              <span>20.1 / ALGODÓN PEINADO</span>
              <span>VISTA REFERENCIAL</span>
            </figcaption>
          </figure>

          <div className={styles.editorPanel}>
            <section className={styles.editorSection} aria-labelledby="design-title">
              <div className={styles.sectionHeading}>
                <span className={styles.sectionNumber}>01</span>
                <h2 id="design-title">Tu estampado</h2>
                <button className={styles.resetButton} type="button" onClick={resetDesign}>
                  <RotateCcw aria-hidden="true" />
                  <span>Reiniciar</span>
                </button>
              </div>

              <div className={styles.modeSwitch} role="group" aria-label="Tipo de estampado">
                <button type="button" aria-pressed={designMode === 'texto'} onClick={() => setDesignMode('texto')}>
                  Texto
                </button>
                <button type="button" aria-pressed={designMode === 'imagen'} onClick={() => setDesignMode('imagen')}>
                  Subir arte
                </button>
              </div>

              {designMode === 'texto' ? (
                <div className={styles.formField}>
                  <label className={styles.fieldLabel} htmlFor="design-text">¿Qué quieres imprimir?</label>
                  <input
                    id="design-text"
                    className={styles.textInput}
                    type="text"
                    maxLength={24}
                    value={designText}
                    onChange={(event) => setDesignText(event.target.value)}
                    placeholder="Escribe tu frase"
                    autoComplete="off"
                  />
                  <div className={styles.fieldMeta}>
                    <span>Máximo 24 caracteres</span>
                    <span>{designText.length}/24</span>
                  </div>
                </div>
              ) : (
                <div className={styles.formField}>
                  <label className={styles.fieldLabel} htmlFor="artwork-file">Tu archivo de impresión</label>
                  <div className={styles.uploadBox}>
                    <div className={styles.uploadCopy}>
                      <Upload aria-hidden="true" />
                      <span>{artwork ? artwork.name : 'PNG, JPG o WEBP · máx. 8 MB'}</span>
                    </div>
                    <input
                      ref={fileInputRef}
                      id="artwork-file"
                      className={styles.fileInput}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleArtworkChange}
                      aria-describedby={artworkError ? 'artwork-error' : 'artwork-help'}
                    />
                    {artworkError ? (
                      <p className={styles.errorMessage} id="artwork-error" role="alert">{artworkError}</p>
                    ) : (
                      <p className={styles.helpText} id="artwork-help">Los PNG con fondo transparente se ven mejor.</p>
                    )}
                  </div>
                </div>
              )}

              {designMode === 'texto' && (
                <div className={styles.optionRow}>
                  <fieldset className={styles.choiceFieldset}>
                    <legend className={styles.fieldLabel}>Tipografía</legend>
                    <div className={styles.fontOptions}>
                      {fontOptions.map((font) => (
                        <button
                          key={font.id}
                          className={styles.fontButton}
                          type="button"
                          aria-pressed={printFont === font.id}
                          onClick={() => setPrintFont(font.id)}
                        >
                          {font.label}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <label className={styles.rangeField} htmlFor="print-size">
                    <span className={styles.fieldLabel}>Tamaño <b>{printSize}px</b></span>
                    <input
                      id="print-size"
                      type="range"
                      min="14"
                      max="28"
                      step="2"
                      value={printSize}
                      onChange={(event) => setPrintSize(Number(event.target.value))}
                    />
                  </label>
                </div>
              )}

              <fieldset className={styles.choiceFieldset}>
                <legend className={styles.fieldLabel}>Color de estampado</legend>
                <div className={styles.swatchRow}>
                  {printColors.map((color) => (
                    <label className={styles.printSwatch} key={color.hex}>
                      <input
                        className={styles.visuallyHidden}
                        type="radio"
                        name="print-color"
                        value={color.hex}
                        checked={printColor === color.hex}
                        onChange={() => setPrintColor(color.hex)}
                      />
                      <span className={styles.swatchDot} style={{ backgroundColor: color.hex }} aria-hidden="true" />
                      <span>{color.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </section>

            <section className={styles.editorSection} aria-labelledby="shirt-title">
              <div className={styles.sectionHeading}>
                <span className={styles.sectionNumber}>02</span>
                <h2 id="shirt-title">Tu polera</h2>
              </div>

              <fieldset className={styles.choiceFieldset}>
                <legend className={styles.fieldLabel}>Color de base</legend>
                <div className={styles.shirtChoices}>
                  {shirtColors.map((color) => (
                    <label className={styles.shirtChoice} key={color.id}>
                      <input
                        className={styles.visuallyHidden}
                        type="radio"
                        name="shirt-color"
                        value={color.id}
                        checked={shirtColor === color.id}
                        onChange={() => setShirtColor(color.id)}
                      />
                      <span className={styles.shirtSwatch} style={{ backgroundColor: color.hex }} aria-hidden="true" />
                      <span>{color.label}</span>
                    </label>
                  ))}
                  <span className={styles.availabilityNote}>Tono sujeto a disponibilidad</span>
                </div>
              </fieldset>

              <div className={styles.sizeAndQuantity}>
                <fieldset className={styles.choiceFieldset}>
                  <legend className={styles.fieldLabel}>Talla</legend>
                  <div className={styles.sizeOptions}>
                    {sizes.map((option) => (
                      <label className={styles.sizeOption} key={option}>
                        <input
                          className={styles.visuallyHidden}
                          type="radio"
                          name="shirt-size"
                          value={option}
                          checked={size === option}
                          onChange={() => setSize(option)}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <label className={styles.quantityField} htmlFor="quantity">
                  <span className={styles.fieldLabel}>Cantidad</span>
                  <input
                    id="quantity"
                    className={styles.quantityInput}
                    type="number"
                    min="1"
                    max="100"
                    value={quantity}
                    onChange={(event) => setQuantity(Math.min(100, Math.max(1, Number(event.target.value) || 1)))}
                  />
                </label>
              </div>
            </section>

            <div className={styles.quoteBlock}>
              <a className={styles.quoteButton} href={quoteHref}>
                <span>Solicitar cotización</span>
                <ArrowUpRight aria-hidden="true" />
              </a>
              <p>Te confirmaremos disponibilidad y precio antes de imprimir.</p>
            </div>
          </div>
        </section>

        <RodsquareDesignGallery />

        <p className={styles.disclaimer}>
          La vista es referencial. Si subiste una imagen, adjúntala al correo al solicitar tu cotización.
        </p>
      </main>

      <SiteFooter />
      <RodsquareProductEffects />
    </div>
  )
}
