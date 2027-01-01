import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, X } from 'lucide-react'
import {
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react'
import { FloralDivider } from './FloralDivider'

/**
 * Prenup photos for the gallery dialog.
 * Add files under public/gallery/ and list them here.
 */
const PRENUP_PHOTOS: readonly { src: string; alt: string }[] = [
  {
    src: '/gallery/prenup-01.jpg',
    alt: 'Florante and Efamae Kaecy in white raising hands',
  },
  {
    src: '/gallery/prenup-02.jpg',
    alt: 'Florante and Efamae Kaecy close up',
  },
  {
    src: '/gallery/prenup-03.jpg',
    alt: 'Florante and Efamae Kaecy in payag',
  },
  {
    src: '/gallery/prenup-04.jpg',
    alt: 'Florante and Efamae Kaecy in green ',
  },
  {
    src: '/gallery/prenup-05.jpg',
    alt: 'Florante and Efamae Kaecy in green',
  },
  {
    src: '/gallery/prenup-06.jpg',
    alt: 'Florante and Efamae Kaecy in green',
  },

  // { src: '/gallery/prenup-03.jpg', alt: 'Florante and Efamae Kaecy prenup photo 3' },
  // { src: '/gallery/prenup-09.jpg', alt: 'Florante and Efamae Kaecy prenup photo 9' },
  // { src: '/gallery/prenup-10.jpg', alt: 'Florante and Efamae Kaecy prenup photo 10' },
  // { src: '/gallery/prenup-04.jpg', alt: 'Florante and Efamae Kaecy prenup photo 4' },
  // { src: '/gallery/prenup-05.jpg', alt: 'Florante and Efamae Kaecy prenup photo 5' },
  // { src: '/gallery/prenup-08.jpg', alt: 'Florante and Efamae Kaecy prenup photo 8' },
]

type Photo = (typeof PRENUP_PHOTOS)[number]

const MIN_ZOOM = 1
const MAX_ZOOM = 4
const ZOOM_STEP = 0.35

function clampZoom(value: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value))
}

function GalleryPhotoViewer({
  photo,
  onClose,
}: {
  photo: Photo
  onClose: () => void
}) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(MIN_ZOOM)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const zoomRef = useRef(zoom)
  const offsetRef = useRef(offset)
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map())
  const pinchRef = useRef<{ distance: number; zoom: number } | null>(null)
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    originX: number
    originY: number
  } | null>(null)
  const interactingRef = useRef(false)

  useEffect(() => {
    zoomRef.current = zoom
  }, [zoom])

  useEffect(() => {
    offsetRef.current = offset
  }, [offset])

  useEffect(() => {
    setZoom(MIN_ZOOM)
    setOffset({ x: 0, y: 0 })
    pointersRef.current.clear()
    pinchRef.current = null
    dragRef.current = null
  }, [photo.src])

  useEffect(() => {
    if (zoom <= MIN_ZOOM) setOffset({ x: 0, y: 0 })
  }, [zoom])

  const zoomBy = (delta: number) => {
    setZoom((current) => clampZoom(current + delta))
  }

  const onWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    event.preventDefault()
    setZoom((current) => clampZoom(current - Math.sign(event.deltaY) * ZOOM_STEP))
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const target = viewportRef.current
    if (!target) return
    target.setPointerCapture(event.pointerId)
    interactingRef.current = true
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })

    if (pointersRef.current.size === 2) {
      const points = Array.from(pointersRef.current.values())
      const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y)
      pinchRef.current = { distance, zoom: zoomRef.current }
      dragRef.current = null
      return
    }

    if (zoomRef.current > MIN_ZOOM) {
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originX: offsetRef.current.x,
        originY: offsetRef.current.y,
      }
    }
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(event.pointerId)) return
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })

    if (pointersRef.current.size >= 2 && pinchRef.current) {
      const points = Array.from(pointersRef.current.values())
      const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y)
      if (pinchRef.current.distance > 0) {
        const ratio = distance / pinchRef.current.distance
        setZoom(clampZoom(pinchRef.current.zoom * ratio))
      }
      return
    }

    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId || zoomRef.current <= MIN_ZOOM) return
    setOffset({
      x: drag.originX + (event.clientX - drag.startX),
      y: drag.originY + (event.clientY - drag.startY),
    })
  }

  const endPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId)
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null
    if (pointersRef.current.size < 2) pinchRef.current = null
    if (pointersRef.current.size === 0) interactingRef.current = false
    try {
      viewportRef.current?.releasePointerCapture(event.pointerId)
    } catch {
      // already released
    }
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col mt-7">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-sage-100 px-4 py-3">
        <p className="truncate font-display text-lg text-sage-900">Photo</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => zoomBy(-ZOOM_STEP)}
            disabled={zoom <= MIN_ZOOM}
            className="rounded-full border border-sage-200 p-2 text-sage-600 transition hover:bg-beige-100 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Zoom out"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(ZOOM_STEP)}
            disabled={zoom >= MAX_ZOOM}
            className="rounded-full border border-sage-200 p-2 text-sage-600 transition hover:bg-beige-100 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Zoom in"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-sage-200 p-2 text-sage-600 transition hover:bg-beige-100"
            aria-label="Back to gallery"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={viewportRef}
        className="flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden bg-beige-100/40 p-3"
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
      >
        <img
          src={photo.src}
          alt={photo.alt}
          draggable={false}
          className="pointer-events-none max-h-full max-w-full select-none object-contain"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: interactingRef.current ? undefined : 'transform 120ms ease-out',
          }}
        />
      </div>
    </div>
  )
}

export function Gallery() {
  const [open, setOpen] = useState(false)
  const [activePhoto, setActivePhoto] = useState<Photo | null>(null)
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const hasPhotos = PRENUP_PHOTOS.length > 0

  useEffect(() => {
    if (!open) {
      setActivePhoto(null)
      return
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus())

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        if (activePhoto) {
          setActivePhoto(null)
          return
        }
        setOpen(false)
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.body.classList.add('invite-dialog-open')

    return () => {
      window.cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      document.body.classList.remove('invite-dialog-open')
      previousFocusRef.current?.focus()
    }
  }, [open, activePhoto])

  const closeGallery = () => {
    setActivePhoto(null)
    setOpen(false)
  }

  return (
    <>
      <motion.section
        id="gallery"
        className="guest-section scroll-mt-20 mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-14 text-center sm:px-6"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <FloralDivider className="" />
        <h2 className="flex flex-col items-center text-sage-800">
          <span className="font-script text-[2.75rem] leading-none sm:text-[3.25rem]">Gallery</span>
        </h2>
        <p className="mt-4 max-w-sm font-display text-[15px] leading-relaxed text-sage-600">
          A glimpse of our prenup moments together.
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-sage-700 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-ivory transition hover:bg-sage-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-400"
        >
          View the Gallery
        </button>
      </motion.section>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              type="button"
              aria-label="Close gallery dialog"
              className="absolute inset-0 bg-sage-900/35"
              onClick={closeGallery}
            />
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className={`relative z-10 flex w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-ivory shadow-xl ${
                activePhoto ? 'h-full max-h-full' : 'max-h-full'
              }`}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {activePhoto ? (
                <GalleryPhotoViewer photo={activePhoto} onClose={() => setActivePhoto(null)} />
              ) : (
                <>
                  <div className="flex shrink-0 items-start justify-between gap-3 border-b border-sage-100 px-5 pb-4 pt-8">
                    <h3 id={titleId} className="font-display text-2xl text-sage-900">
                      Gallery
                    </h3>
                    <button
                      ref={closeRef}
                      type="button"
                      onClick={closeGallery}
                      className="rounded-full border border-sage-200 p-2 text-sage-600 transition hover:bg-beige-100"
                      aria-label="Close"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 pb-8 text-left touch-pan-y sm:px-6">
                    {hasPhotos ? (
                      <ul className="grid grid-cols-1 gap-3">
                        {PRENUP_PHOTOS.map((photo) => (
                          <li key={photo.src}>
                            <button
                              type="button"
                              onClick={() => setActivePhoto(photo)}
                              className="block w-full overflow-hidden rounded-2xl bg-beige-100/60 text-left transition hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-400"
                              aria-label={`Open photo: ${photo.alt}`}
                            >
                              <img
                                src={photo.src}
                                alt={photo.alt}
                                className="h-auto w-full object-cover"
                                loading="lazy"
                                decoding="async"
                              />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="py-10 text-center font-display text-[20px] italic leading-relaxed text-sage-600">
                        Pictures will be added soon.
                      </p>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
