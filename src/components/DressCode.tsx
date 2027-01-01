import { motion } from 'framer-motion'
import type { WeddingSettings } from '../lib/types'
import { FloralDivider } from './FloralDivider'

interface DressCodeProps {
  settings: WeddingSettings
}

const GUEST_SWATCHES = [
  { label: 'Green', className: 'bg-sage-400' },
  { label: 'Beige', className: 'bg-beige-200' },
  { label: 'White', className: 'bg-white ring-1 ring-sage-300/70' },
] as const

const REFRAIN_ROWS = [
  ['Printed shirts', 'ripped jeans'],
  ['shorts', 'slippers or flip-flops'],
  ['athletic wear'],
  ['loud or neon colors'],
] as const

function RefrainDiamond() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 12 12"
      fill="currentColor"
      className="mt-[0.15em] shrink-0 text-sage-500"
      aria-hidden
    >
      <path d="M6 0.6 7.35 4.65 11.4 6 7.35 7.35 6 11.4 4.65 7.35 0.6 6 4.65 4.65Z" />
    </svg>
  )
}

function LeafSprigIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="54"
      height="14"
      viewBox="0 0 54 14"
      fill="none"
      className={`shrink-0 ${className}`.trim()}
      aria-hidden
    >
      <path d="M2 7H52" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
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
    </svg>
  )
}

/** Leaf sprig with tapered hairlines — matches the dress-code divider art. */
function LeafLineDivider({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex w-full max-w-sm items-center justify-center gap-2.5 text-sage-500 ${className}`.trim()}
      aria-hidden
    >
      <span className="h-px min-w-0 flex-1 bg-gradient-to-r from-transparent via-sage-400/70 to-sage-500/90" />
      <LeafSprigIcon className="w-[3.15rem]" />
      <span className="h-px min-w-0 flex-1 bg-gradient-to-l from-transparent via-sage-400/70 to-sage-500/90" />
    </div>
  )
}

function RefrainLeafSprig() {
  return (
    <div className="flex items-center justify-center gap-2 text-sage-500" aria-hidden>
      <span className="h-px w-10 bg-sage-400/85 sm:w-12" />
      <LeafSprigIcon className="w-10" />
      <span className="h-px w-10 bg-sage-400/85 sm:w-12" />
    </div>
  )
}

/** Double-line plaque frame with concave corner notches. */
function RefrainFrame() {
  const notch = 10
  const inset = 3.5
  const outer = notchedRectPath(320, 200, notch)
  const inner = notchedRectPath(320 - inset * 2, 200 - inset * 2, notch - 1.2)

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full text-sage-500"
      viewBox="0 0 320 200"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden
    >
      <path d={outer} stroke="currentColor" strokeWidth="1.15" vectorEffect="non-scaling-stroke" />
      <g transform={`translate(${inset} ${inset})`}>
        <path d={inner} stroke="currentColor" strokeWidth="0.85" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  )
}

function notchedRectPath(width: number, height: number, r: number) {
  // Quadratic corners bow inward (concave notches), matching the plaque frame.
  return [
    `M ${r} 0`,
    `H ${width - r}`,
    `Q ${width - r} ${r} ${width} ${r}`,
    `V ${height - r}`,
    `Q ${width - r} ${height - r} ${width - r} ${height}`,
    `H ${r}`,
    `Q ${r} ${height - r} 0 ${height - r}`,
    `V ${r}`,
    `Q ${r} ${r} ${r} 0`,
    'Z',
  ].join(' ')
}

const PRINCIPAL_FIGURES = [
  {
    src: '/dress-code/principal-man.png',
    alt: 'Principal sponsor man in ivory barong, black slacks, and black dress shoes',
  },
  {
    src: '/dress-code/principal-woman.png',
    alt: 'Principal sponsor woman in cream off-shoulder gown with clutch and heels',
  },
] as const

const SECONDARY_FIGURES = [
  {
    src: '/dress-code/secondary-man.png',
    alt: 'Secondary sponsor man in ivory barong, black slacks, and black dress shoes',
  },
  {
    src: '/dress-code/secondary-woman.png',
    alt: 'Secondary sponsor woman in olive one-shoulder gown with clutch and heels',
  },
] as const

const GUEST_FIGURES = [
  {
    src: '/dress-code/guest-man-1.png',
    alt: 'Guest man in sage button-down, beige trousers, and white sneakers',
  },
  {
    src: '/dress-code/guest-woman-1.png',
    alt: 'Guest woman in sage puff-sleeve midi dress with heels and handbag',
  },
  {
    src: '/dress-code/guest-man-2.png',
    alt: 'Guest man in cream shirt, beige trousers, and white shoes',
  },
  {
    src: '/dress-code/guest-woman-2.png',
    alt: 'Guest woman in sage square-neck midi dress with heels and handbag',
  },
  {
    src: '/dress-code/guest-man-3.png',
    alt: 'Guest man in white shirt, olive trousers, and white sneakers',
  },
  {
    src: '/dress-code/guest-woman-3.png',
    alt: 'Guest woman in cream midi dress with heels and clutch',
  },
] as const

function FigureRow({
  figures,
  heightClass,
  singleLine = false,
}: {
  figures: readonly { src: string; alt: string }[]
  heightClass: string
  singleLine?: boolean
}) {
  if (singleLine) {
    return (
      <div
        className="grid w-full items-end gap-1"
        style={{ gridTemplateColumns: `repeat(${figures.length}, minmax(0, 1fr))` }}
      >
        {figures.map((figure) => (
          <img
            key={figure.src}
            src={figure.src}
            alt={figure.alt}
            className={`${heightClass} mx-auto w-full object-contain`}
            loading="lazy"
            decoding="async"
          />
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-end justify-center gap-2 sm:gap-3">
      {figures.map((figure) => (
        <img
          key={figure.src}
          src={figure.src}
          alt={figure.alt}
          className={`${heightClass} w-auto max-w-full object-contain`}
          loading="lazy"
          decoding="async"
        />
      ))}
    </div>
  )
}

export function DressCode({ settings }: DressCodeProps) {
  void settings

  return (
    <motion.section
      id="dress-code"
      className="guest-section scroll-mt-20 mx-auto flex w-full max-w-3xl flex-col items-center overflow-x-hidden px-4 py-14 text-center sm:px-6"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <FloralDivider className="mt-3" />
      

      <h2 className="flex flex-col items-center text-sage-800 ">
        <span className="font-script mt-1  text-[2.75rem] leading-none sm:text-[3.25rem] ">
          Dress Code
        </span>
      </h2>

      <div className="mt-8 grid w-full grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-6">
        <div className="min-w-0 space-y-3">
          <h3 className="font-display text-base font-semibold uppercase tracking-[0.08em] text-sage-900">
            Principal Sponsor
          </h3>
          <FigureRow figures={PRINCIPAL_FIGURES} heightClass="h-[7.5rem]" />
          <div className="grid grid-cols-2 gap-3">
            <p className="min-w-0 font-display text-[15px] leading-relaxed text-sage-600">
              <span className="font-semibold text-sage-800">Men:</span> Barong and Black Slacks.
            </p>
            <p className="min-w-0 font-display text-[15px] leading-relaxed text-sage-600">
              <span className="font-semibold text-sage-800">Women:</span> Formal Dress in Cream/Beige Colors
            </p>
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          <h3 className="font-display text-base font-semibold uppercase tracking-[0.08em] text-sage-900">
            Secondary Sponsor
          </h3>
          <FigureRow figures={SECONDARY_FIGURES} heightClass="h-[7.5rem]" />
          <div className="grid grid-cols-2 gap-3">
            <p className="min-w-0 font-display text-[15px] leading-relaxed text-sage-600">
              <span className="font-semibold text-sage-800">Men:</span> Barong and Black Slacks.
            </p>
            <p className="min-w-0 font-display text-[15px] leading-relaxed text-sage-600">
              <span className="font-semibold text-sage-800">Women:</span> Formal Dress in Olive Green.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 w-full min-w-0 space-y-3">
        <h3 className="font-display text-base font-semibold uppercase tracking-[0.08em] text-sage-900">
          Guests
        </h3>
        <FigureRow
          figures={GUEST_FIGURES}
          heightClass="h-[clamp(3.75rem,18vw,6.5rem)]"
          singleLine
        />
        <p className="font-display text-[15px] leading-relaxed text-sage-600 font-semibold mb-9">
          Formal or Smart Casual Attire in shades of Green, Beige, and White.
        </p>
        <ul className="mx-auto flex w-full max-w-xs flex-nowrap items-start justify-center gap-2 sm:gap-5">
          {GUEST_SWATCHES.map((swatch) => (
            <li
              key={swatch.label}
              className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center sm:max-w-[4.5rem]"
            >
              <span
                className={`aspect-square w-[clamp(1.75rem,10vw,2.75rem)] rounded-full shadow-sm shadow-sage-900/10 ${swatch.className}`}
                aria-label={swatch.label}
              />
              <span className="text-[clamp(9px,2.8vw,11px)] leading-tight text-sage-600">
                {swatch.label}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <LeafLineDivider className="mt-8" />

      <p className="mt-5 max-w-sm font-display text-base italic leading-relaxed text-sage-700 sm:text-lg">
        Please wear outfits in shades of green, beige and white.
      </p>

      <div className="relative mt-8 w-full min-w-0 max-w-sm">
        <div className="absolute left-1/2 top-0 z-20 w-[min(100%,13.5rem)] -translate-x-1/2 -translate-y-1/2 px-2">
          <div className="rounded-md border border-beige-100/80 bg-sage-600 px-3 py-1.5 text-center shadow-sm shadow-sage-900/10">
            <h3 className="font-display text-[11px] font-semibold uppercase leading-[1.15] tracking-[0.08em] text-beige-50 sm:text-xs">
              Kindly refrain from
              <br />
              wearing
            </h3>
          </div>
        </div>

        <div className="relative overflow-hidden bg-beige-50 px-4 pb-4 pt-8 sm:px-5">
          <RefrainFrame />

          <div
            className="pointer-events-none absolute left-[10px] right-[10px] top-0 flex items-center"
            aria-hidden
          >
            <span className="h-px flex-1 bg-sage-500" />
            <span className="mx-[6.5rem] sm:mx-[7rem]" />
            <span className="h-px flex-1 bg-sage-500" />
          </div>

          <ul className="relative z-10 mx-auto space-y-1.5 pt-1 text-center">
            {REFRAIN_ROWS.map((row) => (
              <li
                key={row.join('-')}
                className="flex flex-wrap items-start justify-center gap-x-3 gap-y-1 font-display text-[13px] italic leading-snug text-sage-600 sm:text-[14px]"
              >
                {row.map((item) => (
                  <span key={item} className="inline-flex max-w-full items-start gap-1.5">
                    <RefrainDiamond />
                    <span className="min-w-0 text-left">{item}</span>
                  </span>
                ))}
              </li>
            ))}
          </ul>

          <div className="relative z-10 mt-3">
            <RefrainLeafSprig />
          </div>
        </div>
      </div>
    </motion.section>
  )
}
