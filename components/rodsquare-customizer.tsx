'use client'

import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from 'react'
import { ArrowUpRight, RotateCcw, Upload } from 'lucide-react'
import { RodsquareProductEffects, SiteFooter, SiteHeader } from '@/components/rodsquare-store'
import { RodsquareDesignGallery } from '@/components/rodsquare-design-gallery'
import { RodsquareInkTitle } from '@/components/rodsquare-ink-title'
import storeStyles from '@/components/rodsquare-store.module.css'
import styles from './rodsquare-customizer.module.css'

type ShirtSide = 'frente' | 'espalda'
type ShirtColor = 'negra' | 'blanca'
type DesignMode = 'texto' | 'imagen'
type PrintFont = 'pixel' | 'sans' | 'serif' | 'mono' | 'impact'

type Artwork = {
  name: string
  url: string
}

type SideDesign = {
  mode: DesignMode
  text: string
  printColor: string
  printFont: PrintFont
  printSize: number
  positionX: number
  positionY: number
  artworkSize: number
  rotation: number
  artwork: Artwork | null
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
  { label: 'Amarillo', hex: '#ffe14d' },
  { label: 'Rosa', hex: '#ff66a8' },
  { label: 'Azul', hex: '#377dff' },
  { label: 'Verde', hex: '#56cf87' },
]

const fontOptions: { id: PrintFont; label: string; family: string }[] = [
  { id: 'pixel', label: 'Pixel', family: "'VT323', 'Courier New', monospace" },
  { id: 'sans', label: 'Sans', family: 'Arial, Helvetica, sans-serif' },
  { id: 'serif', label: 'Serif', family: 'Georgia, serif' },
  { id: 'mono', label: 'Mono', family: "'Courier New', monospace" },
  { id: 'impact', label: 'Impact', family: 'Impact, sans-serif' },
]

const printPositions = [
  { label: 'Superior', top: 39 },
  { label: 'Centro', top: 49 },
  { label: 'Inferior', top: 59 },
]

const sizes = ['M', 'L', 'XL', 'XXL'] as const
const teeSources: Record<ShirtSide, string> = {
  frente: '/images/custom-tee-source.png',
  espalda: '/images/custom-tee-back-source.png',
}
const initialDesigns: Record<ShirtSide, SideDesign> = {
  frente: {
    mode: 'texto',
    text: 'TU DISEÑO',
    printColor: printColors[1].hex,
    printFont: 'pixel',
    printSize: 20,
    positionX: 50,
    positionY: 49,
    artworkSize: 100,
    rotation: 0,
    artwork: null,
  },
  espalda: {
    mode: 'texto',
    text: '',
    printColor: printColors[1].hex,
    printFont: 'pixel',
    printSize: 20,
    positionX: 50,
    positionY: 49,
    artworkSize: 100,
    rotation: 0,
    artwork: null,
  },
}
const teeTemplateDimensions = { width: 1408, height: 768 }
const backTemplateDrawSize = 880

export function RodsquareCustomizer() {
  const [shirtColor, setShirtColor] = useState<ShirtColor>('blanca')
  const [size, setSize] = useState<(typeof sizes)[number]>('L')
  const [quantity, setQuantity] = useState(1)
  const [activeSide, setActiveSide] = useState<ShirtSide>('frente')
  const [designs, setDesigns] = useState<Record<ShirtSide, SideDesign>>(initialDesigns)
  const [artworkErrors, setArtworkErrors] = useState<Record<ShirtSide, string>>({ frente: '', espalda: '' })
  const [shirtImages, setShirtImages] = useState<Record<ShirtSide, string>>({ frente: '', espalda: '' })
  const [shirtImageErrors, setShirtImageErrors] = useState<Record<ShirtSide, boolean>>({ frente: false, espalda: false })
  const fileInputRef = useRef<HTMLInputElement>(null)
  const artworkUrlRefs = useRef<Record<ShirtSide, string | null>>({ frente: null, espalda: null })
  const activeDesign = designs[activeSide]
  const artworkError = artworkErrors[activeSide]

  const updateActiveDesign = (patch: Partial<SideDesign>) => {
    setDesigns((current) => ({
      ...current,
      [activeSide]: { ...current[activeSide], ...patch },
    }))
  }

  useEffect(() => {
    let isMounted = true
    const sides: { side: ShirtSide; sourceUrl: string }[] = [
      { side: 'frente', sourceUrl: teeSources.frente },
      { side: 'espalda', sourceUrl: teeSources.espalda },
    ]

    for (const { side, sourceUrl } of sides) {
      const source = new window.Image()
      source.crossOrigin = 'anonymous'
      source.onload = () => {
        if (!isMounted) return
        const canvas = document.createElement('canvas')
        const isBack = side === 'espalda'
        canvas.width = isBack ? teeTemplateDimensions.width : source.naturalWidth
        canvas.height = isBack ? teeTemplateDimensions.height : source.naturalHeight
        const context = canvas.getContext('2d', { willReadFrequently: true })
        if (!context) {
          setShirtImageErrors((current) => ({ ...current, [side]: true }))
          return
        }

        if (isBack) {
          const offsetX = (canvas.width - backTemplateDrawSize) / 2
          const offsetY = (canvas.height - backTemplateDrawSize) / 2
          context.drawImage(source, offsetX, offsetY, backTemplateDrawSize, backTemplateDrawSize)
        } else {
          context.drawImage(source, 0, 0)
        }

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
        setShirtImages((current) => ({ ...current, [side]: canvas.toDataURL('image/png') }))
      }
      source.onerror = () => {
        if (isMounted) setShirtImageErrors((current) => ({ ...current, [side]: true }))
      }
      source.src = sourceUrl
    }

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(
    () => () => {
      Object.values(artworkUrlRefs.current).forEach((url) => {
        if (url) URL.revokeObjectURL(url)
      })
    },
    [],
  )

  const handleArtworkChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    setArtworkErrors((current) => ({ ...current, [activeSide]: '' }))
    if (!file) return

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setArtworkErrors((current) => ({ ...current, [activeSide]: 'Elige un archivo PNG, JPG o WEBP.' }))
      event.currentTarget.value = ''
      return
    }

    if (file.size > 8 * 1024 * 1024) {
      setArtworkErrors((current) => ({ ...current, [activeSide]: 'El archivo debe pesar menos de 8 MB.' }))
      event.currentTarget.value = ''
      return
    }

    const previousUrl = artworkUrlRefs.current[activeSide]
    if (previousUrl) URL.revokeObjectURL(previousUrl)
    const url = URL.createObjectURL(file)
    artworkUrlRefs.current[activeSide] = url
    updateActiveDesign({ artwork: { name: file.name, url } })
    event.currentTarget.value = ''
  }

  const resetDesign = () => {
    for (const side of ['frente', 'espalda'] as const) {
      const url = artworkUrlRefs.current[side]
      if (url) URL.revokeObjectURL(url)
      artworkUrlRefs.current[side] = null
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
    setShirtColor('blanca')
    setSize('L')
    setQuantity(1)
    setActiveSide('frente')
    setDesigns(initialDesigns)
    setArtworkErrors({ frente: '', espalda: '' })
  }

  const selectedShirt = shirtColors.find((color) => color.id === shirtColor) ?? shirtColors[1]
  const selectedFont = fontOptions.find((font) => font.id === activeDesign.printFont) ?? fontOptions[0]
  const sideDesignSummary = (side: ShirtSide, design: SideDesign) => {
    const sideLabel = side === 'frente' ? 'Frente' : 'Espalda'
    const placement = `posición horizontal ${design.positionX}%, vertical ${design.positionY}%, rotación ${design.rotation}°`
    if (design.mode === 'texto') {
      const text = design.text.trim()
      if (!text) return `${sideLabel}: sin estampado`
      const colorLabel = printColors.find((color) => color.hex === design.printColor)?.label.toLowerCase() ?? 'personalizado'
      const fontLabel = fontOptions.find((font) => font.id === design.printFont)?.label ?? 'Pixel'
      return `${sideLabel}: texto “${text}” en color ${colorLabel}, fuente ${fontLabel}, tamaño ${design.printSize} px, ${placement}`
    }
    return design.artwork ? `${sideLabel}: archivo ${design.artwork.name}, escala ${design.artworkSize}%, ${placement}` : `${sideLabel}: archivo pendiente de subir`
  }
  const hasArtwork = (['frente', 'espalda'] as const).some(
    (side) => designs[side].mode === 'imagen' && designs[side].artwork,
  )
  const mailBody = [
    'Hola MEGACHIDO, quiero cotizar una polera personalizada:',
    `- Color de polera: ${selectedShirt.label}`,
    `- Talla: ${size}`,
    `- Cantidad: ${quantity}`,
    `- ${sideDesignSummary('frente', designs.frente)}`,
    `- ${sideDesignSummary('espalda', designs.espalda)}`,
    hasArtwork ? '- Voy a adjuntar los archivos de arte al correo.' : '',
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
            <RodsquareInkTitle />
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
              <span className={styles.previewView}>
                {activeSide === 'frente' ? 'FRENTE / 01' : 'ESPALDA / 02'}
              </span>
            </div>

            <div
              className={styles.previewStage}
              role="img"
              aria-label={`Polera ${selectedShirt.label.toLowerCase()}, vista de ${activeSide}, talla ${size}, ${
                activeDesign.mode === 'texto'
                  ? activeDesign.text.trim()
                    ? `con el texto ${activeDesign.text}`
                    : 'sin estampado'
                  : activeDesign.artwork
                    ? `con el diseño ${activeDesign.artwork.name}`
                    : 'con una imagen pendiente de subir'
              }`}
            >
              {shirtImageErrors[activeSide] ? (
                <div className={styles.previewLoading} role="status">Vista previa no disponible</div>
              ) : shirtImages[activeSide] ? (
                <div className={styles.teeCanvas} data-side={activeSide} aria-hidden="true">
                  <div
                    className={styles.teeColorLayer}
                    style={{
                      backgroundColor: selectedShirt.hex,
                      maskImage: `url("${shirtImages[activeSide]}")`,
                      WebkitMaskImage: `url("${shirtImages[activeSide]}")`,
                    } as CSSProperties}
                  />
                  <img className={styles.teeTexture} src={shirtImages[activeSide]} alt="" />
                  <img className={styles.teeHighlights} src={shirtImages[activeSide]} alt="" />
                  <div
                    className={styles.printArea}
                    style={{
                      left: `${activeDesign.positionX}%`,
                      top: `${activeDesign.positionY}%`,
                      transform: `translate(-50%, -50%) rotate(${activeDesign.rotation}deg)`,
                    }}
                  >
                    {activeDesign.mode === 'texto' && activeDesign.text.trim() ? (
                      <span
                        className={styles.printText}
                        style={{
                          color: activeDesign.printColor,
                          fontFamily: selectedFont.family,
                          fontSize: `${activeDesign.printSize}px`,
                        }}
                      >
                        {activeDesign.text}
                      </span>
                    ) : activeDesign.mode === 'imagen' && activeDesign.artwork ? (
                      <img className={styles.artworkPreview} src={activeDesign.artwork.url} alt="" style={{ width: `${activeDesign.artworkSize}%` }} />
                    ) : null}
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

              <div className={styles.sideControl}>
                <span className={styles.fieldLabel}>Lado a personalizar</span>
                <div className={styles.sideSwitch} role="group" aria-label="Lado de la polera">
                  <button type="button" aria-pressed={activeSide === 'frente'} onClick={() => setActiveSide('frente')}>
                    Frente
                  </button>
                  <button type="button" aria-pressed={activeSide === 'espalda'} onClick={() => setActiveSide('espalda')}>
                    Espalda
                  </button>
                </div>
              </div>

              <div className={styles.modeSwitch} role="group" aria-label="Tipo de estampado">
                <button type="button" aria-pressed={activeDesign.mode === 'texto'} onClick={() => updateActiveDesign({ mode: 'texto' })}>
                  Texto
                </button>
                <button type="button" aria-pressed={activeDesign.mode === 'imagen'} onClick={() => updateActiveDesign({ mode: 'imagen' })}>
                  Subir arte
                </button>
              </div>

              {activeDesign.mode === 'texto' ? (
                <div className={styles.formField}>
                  <label className={styles.fieldLabel} htmlFor="design-text">
                    {activeSide === 'frente' ? '¿Qué quieres imprimir?' : '¿Qué quieres imprimir en la espalda?'}
                  </label>
                  <input
                    id="design-text"
                    className={styles.textInput}
                    type="text"
                    maxLength={24}
                    value={activeDesign.text}
                    onChange={(event) => updateActiveDesign({ text: event.target.value })}
                    placeholder="Escribe tu frase"
                    autoComplete="off"
                  />
                  <div className={styles.fieldMeta}>
                    <span>Máximo 24 caracteres</span>
                    <span>{activeDesign.text.length}/24</span>
                  </div>
                </div>
              ) : (
                <div className={styles.formField}>
                  <label className={styles.fieldLabel} htmlFor="artwork-file">
                    {activeSide === 'frente' ? 'Tu archivo de impresión' : 'Archivo de impresión para la espalda'}
                  </label>
                  <div className={styles.uploadBox}>
                    <div className={styles.uploadCopy}>
                      <Upload aria-hidden="true" />
                      <span>{activeDesign.artwork ? activeDesign.artwork.name : 'PNG, JPG o WEBP · máx. 8 MB'}</span>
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

              {activeDesign.mode === 'texto' && (
                <div className={styles.optionRow}>
                  <fieldset className={styles.choiceFieldset}>
                    <legend className={styles.fieldLabel}>Tipografía</legend>
                    <div className={styles.fontOptions}>
                      {fontOptions.map((font) => (
                        <button
                          key={font.id}
                          className={styles.fontButton}
                          type="button"
                          aria-pressed={activeDesign.printFont === font.id}
                          onClick={() => updateActiveDesign({ printFont: font.id })}
                        >
                          {font.label}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <label className={styles.rangeField} htmlFor="print-size">
                    <span className={styles.fieldLabel}>Tamaño <b>{activeDesign.printSize}px</b></span>
                    <input
                      id="print-size"
                      type="range"
                      min="14"
                      max="28"
                      step="2"
                      value={activeDesign.printSize}
                      onChange={(event) => updateActiveDesign({ printSize: Number(event.target.value) })}
                    />
                  </label>
                </div>
              )}

              {activeDesign.mode === 'imagen' && (
                <label className={styles.rangeField} htmlFor="artwork-size">
                  <span className={styles.fieldLabel}>Escala de imagen <b>{activeDesign.artworkSize}%</b></span>
                  <input id="artwork-size" type="range" min="50" max="150" step="10" value={activeDesign.artworkSize} onChange={(event) => updateActiveDesign({ artworkSize: Number(event.target.value) })} />
                </label>
              )}

              <fieldset className={styles.choiceFieldset}>
                <legend className={styles.fieldLabel}>Ubicación del estampado</legend>
                <div className={styles.positionOptions}>
                  {printPositions.map((position) => (
                    <button key={position.label} className={styles.fontButton} type="button" aria-pressed={activeDesign.positionY === position.top} onClick={() => updateActiveDesign({ positionY: position.top })}>
                      {position.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className={styles.rangeField} htmlFor="print-position-x">
                <span className={styles.fieldLabel}>Posición horizontal <b>{activeDesign.positionX}%</b></span>
                <input id="print-position-x" type="range" min="40" max="60" value={activeDesign.positionX} onChange={(event) => updateActiveDesign({ positionX: Number(event.target.value) })} />
              </label>
              <label className={styles.rangeField} htmlFor="print-position-y">
                <span className={styles.fieldLabel}>Posición vertical <b>{activeDesign.positionY}%</b></span>
                <input id="print-position-y" type="range" min="30" max="65" value={activeDesign.positionY} onChange={(event) => updateActiveDesign({ positionY: Number(event.target.value) })} />
              </label>

              <label className={styles.rangeField} htmlFor="print-rotation">
                <span className={styles.fieldLabel}>Rotación <b>{activeDesign.rotation}°</b></span>
                <input id="print-rotation" type="range" min="-45" max="45" step="5" value={activeDesign.rotation} onChange={(event) => updateActiveDesign({ rotation: Number(event.target.value) })} />
              </label>

              {activeDesign.mode === 'texto' && <fieldset className={styles.choiceFieldset}>
                <legend className={styles.fieldLabel}>Color de estampado</legend>
                <div className={styles.swatchRow}>
                  {printColors.map((color) => (
                    <label className={styles.printSwatch} key={color.hex}>
                      <input
                        className={styles.visuallyHidden}
                        type="radio"
                        name="print-color"
                        value={color.hex}
                        checked={activeDesign.printColor === color.hex}
                        onChange={() => updateActiveDesign({ printColor: color.hex })}
                      />
                      <span className={styles.swatchDot} style={{ backgroundColor: color.hex }} aria-hidden="true" />
                      <span>{color.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>}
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
