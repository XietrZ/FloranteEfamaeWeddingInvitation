import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { startWeddingMusic } from '../lib/weddingMusic'

interface CurtainOpeningProps {
  coupleNames: string
  weddingDate?: string
  onOpened: () => void
}

/** Letterpress / embossed cream type on cream paper */
const LETTERPRESS =
  '0.5px 0.5px 0 rgba(255,252,245,0.95), -0.6px -0.6px 0.8px rgba(120,100,78,0.22)'

/** 1 = current size. Raise to enlarge all invitation-card type together. */
const CARD_TYPE_SCALE = 1.3

type Phase = 'closed' | 'opening' | 'revealed' | 'exiting'

const ENVELOPE_BEIGE = '#E8D9C4'

/** Paper-weight hinge: short hesitation, steady lift, soft settle — no bounce */
const PAPER_EASE: [number, number, number, number] = [0.45, 0.02, 0.2, 1]
/** Staggered open: top → bottom → left & right together (after seal ~0.4s) */
const SIDE_DURATION = 3 // adjust the envelope animation 
const TOP_DELAY = 0.6 // adjust the envelope animation 
const BOTTOM_DELAY = TOP_DELAY + SIDE_DURATION
const LR_DELAY = BOTTOM_DELAY + SIDE_DURATION

/**
 * Full-envelope beige pearl texture. Always fill the envelope root (`inset-0`) so
 * every flap/fold clips the same continuous design.
 */
function PearlPaper({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      <div className="absolute inset-0" style={{ backgroundColor: ENVELOPE_BEIGE }} />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: 'url(/envelope-ivory-emboss.jpg)',
          backgroundSize: '100% 100%',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          // Warm the ivory photo into beige paper
          filter: 'sepia(0.42) saturate(0.55) contrast(1.06) brightness(0.96) hue-rotate(-6deg)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(165deg, rgba(245,236,220,0.4) 0%, rgba(226,210,184,0.28) 48%, rgba(198,176,148,0.34) 100%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 28% 18%, rgba(255,250,240,0.55), transparent 42%), radial-gradient(circle at 72% 78%, rgba(176,148,112,0.16), transparent 46%)',
        }}
      />
    </div>
  )
}

/** Sage wax seal asset — includes embossed initials (transparent PNG) */
function WaxSeal() {
  return (
    <div className="relative h-full w-full">
      <img
        src="/wax-seal-sage.png"
        alt="F & E wax seal"
        draggable={false}
        className="pointer-events-none h-full w-full select-none object-contain drop-shadow-[0_10px_16px_rgba(63,70,56,0.28)]"
      />
    </div>
  )
}

/** Crease lines — fade together as all four sides hinge open */
function EnvelopeCreases({ open }: { open: boolean }) {
  const fade = {
    opacity: open ? 0 : 1,
    transition: {
      duration: 0.55,
      delay: open ? TOP_DELAY : 0,
      ease: 'easeOut' as const,
    },
  }

  return (
    <svg
      className="pointer-events-none absolute inset-0 z-[22] h-full w-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden
    >
      <motion.g fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" animate={fade}>
        <path d="M0 0 L50 50" stroke="#3F4638" strokeOpacity="0.2" strokeWidth="0.55" />
        <path d="M0 100 L50 50" stroke="#3F4638" strokeOpacity="0.2" strokeWidth="0.55" />
        <path d="M0.6 0.8 L50 50" stroke="#FEFDF8" strokeOpacity="0.5" strokeWidth="0.35" />
        <path d="M0.6 99.2 L50 50" stroke="#FEFDF8" strokeOpacity="0.5" strokeWidth="0.35" />
        <path d="M100 0 L50 50" stroke="#3F4638" strokeOpacity="0.2" strokeWidth="0.55" />
        <path d="M100 100 L50 50" stroke="#3F4638" strokeOpacity="0.2" strokeWidth="0.55" />
        <path d="M99.4 0.8 L50 50" stroke="#FEFDF8" strokeOpacity="0.5" strokeWidth="0.35" />
        <path d="M99.4 99.2 L50 50" stroke="#FEFDF8" strokeOpacity="0.5" strokeWidth="0.35" />
        <path
          d="M0 0 L50 50 L100 0"
          stroke="#6F6558"
          strokeOpacity="0.32"
          strokeWidth="0.75"
          strokeLinejoin="round"
        />
      </motion.g>
    </svg>
  )
}

export function CurtainOpening({ onOpened }: CurtainOpeningProps) {
  const [phase, setPhase] = useState<Phase>('closed')
  const [gone, setGone] = useState(false)
  const [sidesClear, setSidesClear] = useState(false)
  const finishedRef = useRef(false)
  const timersRef = useRef<number[]>([])
  const isOpen = phase !== 'closed'
  const sidesOpen = phase === 'opening' || phase === 'revealed' || phase === 'exiting'

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }

  useEffect(() => () => clearTimers(), [])

  const finish = () => {
    if (finishedRef.current) return
    finishedRef.current = true
    clearTimers()
    startWeddingMusic()
    setGone(true)
    onOpened()
  }

  const handleOpen = () => {
    if (phase !== 'closed') return
    startWeddingMusic()
    // Pin the invitation to the top behind the envelope so the reveal has no scroll
    const viewport = document.querySelector('.invite-viewport')
    if (viewport instanceof HTMLElement) viewport.scrollTop = 0
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
    setPhase('opening')
    // Seal → top → bottom → left+right → hold → exit
    const openMs = (LR_DELAY + SIDE_DURATION) * 1000
    timersRef.current.push(
      window.setTimeout(() => setSidesClear(true), openMs + 150),
      window.setTimeout(() => setPhase('revealed'), openMs + 400),
      window.setTimeout(() => setPhase('exiting'), openMs + 5000), //5000 make the invitation card exit show longer
      window.setTimeout(() => finish(), openMs + 5800), //5800 fading out of card must be bigger than 'exiting' Gap: 800ms
    )
  }

  // Shadows darken while sides are lifting, then ease lighter once open
  const sidesLifting = phase === 'opening' && !sidesClear
  const shadeOpacity = !isOpen ? 1 : sidesLifting ? 1 : 0.35
  const liftShade = sidesLifting ? 0.12 : 0
  const hinge = (delay: number) => ({
    duration: SIDE_DURATION,
    delay: sidesOpen ? delay : 0,
    ease: PAPER_EASE,
  })

  return (
    <AnimatePresence>
      {!gone && (
        <motion.div
          className={`fixed inset-0 z-50 ${isOpen ? 'overflow-visible' : 'overflow-hidden'}`}
          initial={{ opacity: 1 }}
          animate={{ opacity: phase === 'exiting' ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        >
          <motion.button
            type="button"
            aria-label="Open wedding invitation"
            disabled={phase !== 'closed'}
            onClick={handleOpen}
            className="absolute inset-0 z-10 flex h-full w-full cursor-pointer items-center justify-center border-0 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sage-500"
            style={{ perspective: 'min(1200px, 110vw)', backgroundColor: ENVELOPE_BEIGE }}
            animate={
              phase === 'exiting'
                ? { scale: 1.04, y: -18, opacity: 0 }
                : { scale: 1, y: 0, opacity: 1 }
            }
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className="relative mx-auto h-full w-full"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Uniform beige shell */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ backgroundColor: ENVELOPE_BEIGE }}
              >
                <PearlPaper />
              </div>

              {/* Invitation card — cream letterpress “Save the Date” card; revealed when sides clear */}
              <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[clamp(0.35rem,1vw,0.75rem)]"
                style={{
                  zIndex: sidesClear || phase === 'revealed' || phase === 'exiting' ? 25 : 5,
                  width: 'min(78%, 22rem)',
                  height: 'min(62%, 30rem)',
                  background: 'linear-gradient(165deg, #FFFaf3 0%, #F7F0E4 48%, #EFE6D6 100%)',
                  boxShadow:
                    '0 18px 40px rgba(63,70,56,0.16), 0 1px 0 rgba(255,255,255,0.85), inset 0 1px 0 rgba(255,255,255,0.9)',
                }}
              >
                <div
                  className="absolute inset-0 opacity-[0.28]"
                  style={{
                    backgroundImage: 'url(/envelope-ivory-emboss.jpg)',
                    backgroundSize: 'cover',
                    filter: 'saturate(0.25) brightness(1.22) contrast(1.05)',
                  }}
                />

                {/* Double gold frame with corner notches */}
                <div
                  className="pointer-events-none absolute inset-[clamp(8px,1.8vw,14px)]"
                  aria-hidden
                >
                  <svg
                    className="h-full w-full"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    fill="none"
                  >
                    <path
                      d="M8 2 H92 L98 8 V92 L92 98 H8 L2 92 V8 Z"
                      stroke="#C4A878"
                      strokeWidth="0.55"
                      vectorEffect="non-scaling-stroke"
                    />
                    <path
                      d="M10 4.8 H90 L95.2 10 V90 L90 95.2 H10 L4.8 90 V10 Z"
                      stroke="#C4A878"
                      strokeWidth="0.4"
                      vectorEffect="non-scaling-stroke"
                      opacity="0.9"
                    />
                  </svg>
                </div>

                <div
                  className="relative flex h-full flex-col items-center justify-center px-[clamp(1.1rem,4.5vw,2.1rem)] py-[clamp(1rem,3.2vh,1.75rem)] text-center"
                  style={{ fontSize: `${CARD_TYPE_SCALE * 100}%` }}
                >
                  <h2
                    className="font-display font-medium uppercase leading-[1.08] text-sage-800"
                    style={{
                      fontSize: 'clamp(0.95em, 2.6vw + 0.2em, 1.55em)',
                      letterSpacing: '0.02em',
                      textShadow: LETTERPRESS,
                    }}
                  >
                    Save
                    <br />
                    the Date
                  </h2>

                  {/* Interlocking rings */}
                  <div
                    className="mt-[clamp(0.4rem,1.2vh,0.7rem)] flex items-center justify-center gap-2"
                    aria-hidden
                  >
                    <span
                      className="h-px w-[clamp(1.1rem,3.5vw,1.85rem)]"
                      style={{ background: 'linear-gradient(90deg, transparent, #C4A878)' }}
                    />
                    <svg
                      viewBox="0 0 40 18"
                      className="shrink-0"
                      style={{ width: 'clamp(1.7rem, 5vw, 2.35rem)', height: 'auto' }}
                      fill="none"
                    >
                      <circle
                        cx="13"
                        cy="9"
                        r="6.2"
                        stroke="#C4A878"
                        strokeWidth="1.15"
                      />
                      <circle
                        cx="27"
                        cy="9"
                        r="6.2"
                        stroke="#C4A878"
                        strokeWidth="1.15"
                      />
                    </svg>
                    <span
                      className="h-px w-[clamp(1.1rem,3.5vw,1.85rem)]"
                      style={{ background: 'linear-gradient(90deg, #C4A878, transparent)' }}
                    />
                  </div>

                  <p
                    className="mt-[clamp(0.4rem,1.2vh,0.7rem)] leading-none text-sage-800"
                    style={{
                      fontFamily: "'Italianno', var(--font-couple), cursive",
                      fontSize: 'clamp(1.05em, 2.8vw + 1.25em, 1.65em)',
                      textShadow: LETTERPRESS,
                    }}
                  >
                    We are getting married
                  </p>

                  <p
                    className="mt-[clamp(0.45rem,1.3vh,0.75rem)] max-w-[22ch] font-display italic tracking-tight text-sage-800"
                    style={{
                      fontSize: 'clamp(0.62em, 1.35vw + 0.60em, 1.72em)',
                      letterSpacing: '-0.04em',
                      lineHeight: 1.1,
                      textShadow: LETTERPRESS,
                    }}
                  >
                    “For I know the plans I have for you, declares the Lord, plans to prosper you
                    and not to harm you, plans to give you hope and a future.”
                  </p>

                  <p
                    className="mt-[clamp(1.0rem,0.8vh,1.45rem)] font-display italic text-sage-800"
                    style={{
                      fontSize: 'clamp(0.48em, 1.15vw + 0.56em, 1.64em)',
                      textShadow: LETTERPRESS,
                    }}
                  >
                    — Jeremiah 29:11
                  </p>

                  {/* Leaf sprig */}
                  <div
                    className="mt-[clamp(0.4rem,1.2vh,0.7rem)] flex items-center justify-center gap-2 text-sage-500"
                    aria-hidden
                  >
                    <span className="h-px w-[clamp(0.85rem,2.8vw,1.4rem)] bg-sage-400/80" />
                    <svg
                      width="42"
                      height="11"
                      viewBox="0 0 54 14"
                      fill="none"
                      className="shrink-0"
                      style={{ width: 'clamp(1.6rem, 4.5vw, 2.2rem)', height: 'auto' }}
                    >
                      <path
                        d="M2 7H52"
                        stroke="currentColor"
                        strokeWidth="0.9"
                        strokeLinecap="round"
                      />
                      <path
                        d="M16 7C14.2 5.2 12.2 3.8 9.8 3.2C12.4 3.9 14.5 5.2 16 7Z"
                        stroke="currentColor"
                        strokeWidth="0.85"
                      />
                      <path
                        d="M16 7C14.2 8.8 12.2 10.2 9.8 10.8C12.4 10.1 14.5 8.8 16 7Z"
                        stroke="currentColor"
                        strokeWidth="0.85"
                      />
                      <path
                        d="M22 7C20.6 5.5 19 4.4 17 4C19.2 4.6 20.8 5.6 22 7Z"
                        stroke="currentColor"
                        strokeWidth="0.85"
                      />
                      <path
                        d="M22 7C20.6 8.5 19 9.6 17 10C19.2 9.4 20.8 8.4 22 7Z"
                        stroke="currentColor"
                        strokeWidth="0.85"
                      />
                      <path
                        d="M27 7C26.2 5.9 25.2 5.2 24 5C25.3 5.3 26.2 6 27 7Z"
                        stroke="currentColor"
                        strokeWidth="0.85"
                      />
                      <path
                        d="M27 7C26.2 8.1 25.2 8.8 24 9C25.3 8.7 26.2 8 27 7Z"
                        stroke="currentColor"
                        strokeWidth="0.85"
                      />
                      <path
                        d="M32 7C33.4 5.5 35 4.4 37 4C34.8 4.6 33.2 5.6 32 7Z"
                        stroke="currentColor"
                        strokeWidth="0.85"
                      />
                      <path
                        d="M32 7C33.4 8.5 35 9.6 37 10C34.8 9.4 33.2 8.4 32 7Z"
                        stroke="currentColor"
                        strokeWidth="0.85"
                      />
                      <path
                        d="M38 7C39.8 5.2 41.8 3.8 44.2 3.2C41.6 3.9 39.5 5.2 38 7Z"
                        stroke="currentColor"
                        strokeWidth="0.85"
                      />
                      <path
                        d="M38 7C39.8 8.8 41.8 10.2 44.2 10.8C41.6 10.1 39.5 8.8 38 7Z"
                        stroke="currentColor"
                        strokeWidth="0.85"
                      />
                      <circle cx="27" cy="7" r="0.9" fill="currentColor" />
                    </svg>
                    <span className="h-px w-[clamp(0.85rem,2.8vw,1.4rem)] bg-sage-400/80" />
                  </div>

                  <p
                    className="mt-[clamp(0.4rem,1.2vh,0.7rem)] font-display font-medium font-weight-bold uppercase text-sage-500"
                    style={{
                      fontSize: 'clamp(0.58em, 1.4vw + 2.75em, 1em)',
                      letterSpacing: '0.28em',
                      textShadow: LETTERPRESS,
                    }}
                  >
                    12.02.2026
                  </p>
                </div>
              </div>

              {/*
                All four sides use the same half-panel hinge geometry:
                panel is only the flap’s half of the envelope, hinged on the outer edge,
                so top/bottom swing open like left/right (not foreshortened on a full-screen plane).
                PearlPaper is sized to the full envelope so the closed texture stays continuous.
              */}

              {/* Left fold */}
              <motion.div
                className="pointer-events-none absolute inset-y-0 left-0 z-[14] w-1/2 origin-left"
                style={{ transformStyle: 'preserve-3d' }}
                initial={false}
                animate={{ rotateY: sidesOpen ? -168 : 0 }}
                transition={hinge(LR_DELAY)}
              >
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{
                    clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
                    boxShadow: 'inset -14px 0 24px rgba(63,70,56,0.1)',
                    backfaceVisibility: 'hidden',
                    backgroundColor: ENVELOPE_BEIGE,
                  }}
                >
                  <div className="absolute inset-y-0 left-0 h-full w-[200%]">
                    <PearlPaper />
                  </div>
                  <motion.div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent 45%, rgba(63,70,56,0.12) 100%)',
                      clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
                    }}
                    animate={{ opacity: shadeOpacity }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                  <motion.div
                    className="absolute inset-0"
                    style={{
                      background: 'rgba(63,70,56,1)',
                      clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
                    }}
                    animate={{ opacity: liftShade }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                </div>
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{
                    clipPath: 'polygon(0 0, 100% 50%, 0 100%)',
                    transform: 'rotateY(180deg)',
                    backfaceVisibility: 'hidden',
                    backgroundColor: ENVELOPE_BEIGE,
                  }}
                >
                  <div className="absolute inset-y-0 left-0 h-full w-[200%]">
                    <PearlPaper />
                  </div>
                </div>
              </motion.div>

              {/* Right fold */}
              <motion.div
                className="pointer-events-none absolute inset-y-0 right-0 z-[14] w-1/2 origin-right"
                style={{ transformStyle: 'preserve-3d' }}
                initial={false}
                animate={{ rotateY: sidesOpen ? 168 : 0 }}
                transition={hinge(LR_DELAY)}
              >
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{
                    clipPath: 'polygon(100% 0, 0 50%, 100% 100%)',
                    boxShadow: 'inset 14px 0 24px rgba(63,70,56,0.1)',
                    backfaceVisibility: 'hidden',
                    backgroundColor: ENVELOPE_BEIGE,
                  }}
                >
                  <div className="absolute inset-y-0 right-0 h-full w-[200%]">
                    <PearlPaper />
                  </div>
                  <motion.div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(270deg, transparent 45%, rgba(63,70,56,0.12) 100%)',
                      clipPath: 'polygon(100% 0, 0 50%, 100% 100%)',
                    }}
                    animate={{ opacity: shadeOpacity }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                  <motion.div
                    className="absolute inset-0"
                    style={{
                      background: 'rgba(63,70,56,1)',
                      clipPath: 'polygon(100% 0, 0 50%, 100% 100%)',
                    }}
                    animate={{ opacity: liftShade }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                </div>
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{
                    clipPath: 'polygon(100% 0, 0 50%, 100% 100%)',
                    transform: 'rotateY(180deg)',
                    backfaceVisibility: 'hidden',
                    backgroundColor: ENVELOPE_BEIGE,
                  }}
                >
                  <div className="absolute inset-y-0 right-0 h-full w-[200%]">
                    <PearlPaper />
                  </div>
                </div>
              </motion.div>

              {/*
                Bottom / top: swing TOWARD the viewer (outward door), not into -Z behind the
                shell — that was foreshortening them into the edges. z above the side flaps
                so their shorter arc isn’t covered while all four open together.
              */}

              {/* Bottom pocket — origin-bottom, rotateX outward like right’s rotateY */}
              <motion.div
                className="pointer-events-none absolute inset-x-0 bottom-0 z-[16] h-1/2 origin-bottom"
                style={{ transformStyle: 'preserve-3d' }}
                initial={false}
                animate={{ rotateX: sidesOpen ? -168 : 0, z: sidesOpen ? 48 : 2 }}
                transition={hinge(BOTTOM_DELAY)}
              >
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{
                    clipPath: 'polygon(0 100%, 50% 0, 100% 100%)',
                    boxShadow: 'inset 0 -16px 28px rgba(63,70,56,0.1)',
                    backfaceVisibility: 'hidden',
                    backgroundColor: ENVELOPE_BEIGE,
                  }}
                >
                  <div className="absolute inset-x-0 bottom-0 h-[200%] w-full">
                    <PearlPaper />
                  </div>
                  <motion.div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(0deg, rgba(63,70,56,0.06) 0%, transparent 40%, rgba(255,255,255,0.2) 100%)',
                      clipPath: 'polygon(0 100%, 50% 0, 100% 100%)',
                    }}
                    animate={{ opacity: shadeOpacity }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                  <motion.div
                    className="absolute inset-0"
                    style={{
                      background: 'rgba(63,70,56,1)',
                      clipPath: 'polygon(0 100%, 50% 0, 100% 100%)',
                    }}
                    animate={{ opacity: liftShade }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                </div>
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{
                    clipPath: 'polygon(0 100%, 50% 0, 100% 100%)',
                    transform: 'rotateX(180deg)',
                    backfaceVisibility: 'hidden',
                    backgroundColor: ENVELOPE_BEIGE,
                  }}
                >
                  <div className="absolute inset-x-0 bottom-0 h-[200%] w-full">
                    <PearlPaper />
                  </div>
                </div>
              </motion.div>

              {/* Top flap — origin-top, rotateX outward like left’s rotateY */}
              <motion.div
                className="pointer-events-none absolute inset-x-0 top-0 z-[16] h-1/2 origin-top"
                style={{ transformStyle: 'preserve-3d' }}
                initial={false}
                animate={{ rotateX: sidesOpen ? 168 : 0, z: sidesOpen ? 48 : 2 }}
                transition={hinge(TOP_DELAY)}
              >
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    boxShadow: '0 16px 36px rgba(63,70,56,0.18)',
                    backfaceVisibility: 'hidden',
                    backgroundColor: ENVELOPE_BEIGE,
                  }}
                >
                  <div className="absolute inset-x-0 top-0 h-[200%] w-full">
                    <PearlPaper />
                  </div>
                  <motion.div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(255,250,240,0.38) 0%, transparent 38%, rgba(63,70,56,0.08) 100%)',
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    }}
                    animate={{ opacity: shadeOpacity }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                  <motion.div
                    className="absolute inset-0"
                    style={{
                      background: 'rgba(63,70,56,1)',
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    }}
                    animate={{ opacity: liftShade }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                  <div className="absolute inset-x-0 top-0 h-px bg-[#F5EDE0]/60" />
                </div>
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    transform: 'rotateX(180deg)',
                    backfaceVisibility: 'hidden',
                    backgroundColor: ENVELOPE_BEIGE,
                  }}
                >
                  <div className="absolute inset-x-0 top-0 h-[200%] w-full">
                    <PearlPaper />
                  </div>
                </div>
              </motion.div>

              <EnvelopeCreases open={sidesOpen} />
            </div>

            {/* Seal + prompt sit above the 3D flaps (outside preserve-3d) so flaps never cover them */}
            <motion.div
              className="pointer-events-none absolute left-1/2 top-1/2 z-30 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
              initial={false}
              animate={isOpen ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div
                style={{
                  width: 'clamp(5.5rem, 24vmin, 10rem)',
                  height: 'clamp(5.5rem, 24vmin, 10rem)',
                }}
              >
                <WaxSeal />
              </div>
              <span
                className="mt-[clamp(0.85rem,2.5vh,1.75rem)] text-center font-medium uppercase text-[#8A7B68]"
                style={{
                  fontSize: 'clamp(0.62rem, 1.4vw + 0.35rem, 0.85rem)',
                  letterSpacing: '0.34em',
                }}
              >
                Tap to open
              </span>
            </motion.div>
          </motion.button>

          <button
            type="button"
            onClick={finish}
            className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-40 rounded-full border border-[#D6C9B6]/90 bg-[#FEFDF8]/92 px-4 py-2 text-xs font-medium tracking-wide text-[#8A7B68] shadow-[0_4px_16px_rgba(63,70,56,0.08)] backdrop-blur-sm transition hover:bg-white hover:text-[#3F4638] focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-400 sm:bottom-8 sm:right-8"
          >
            Skip intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
