import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { FloralDivider } from './FloralDivider'

/**
 * Manually curated entourage list for the invitation dialog.
 * Edit names here — they are not loaded from the database.
 */
const ENTOURAGE_LIST = {
  parentsOfTheGroom: [
    'Mr. Alberto S. Sacedor',
    'Mrs. Lodivina V. Sacedor',
  ],
  parentsOfTheBride: [
    'Mr. Dominador M. Adobo',
    'Mrs. Jocelyn S. Adobo',
  ],
  /** Shown in two columns */
  principalSponsors: [
    'Engr. Zosimo V. Adobo',
    'Mayor Gemma G. Adobo',
    'Dr. Ryan Teofel P. Arpon',
    'Hon. Lucille C. Roa',
    'Mr. Herman D. Donato',
    'Dr. Alma M. Atibula',
    'Mr. Efren C. Superable',
    'Dr. Jenebel J. Sevillano',
    'Hon. Crisologo S. Adobo',
    'Mrs. Roxan S. Marilao',
    'Ptr. Orlando S. Heguillena',
    'Mrs. Precilla V. Luna',
    'Mr. Arvin T. Garzon',
    'Mrs. Mary Paz B. Garzon',
    'Mr. Alberto L. Vaporoso',
    'Mrs. Nonita M. Vaporoso',
    'Mr. Elias S. Coma',
    'Mrs. Edna S. Coma',
    'Mr. Alejandro C. Estrera',
    'Mrs. Marina V. Estrera',
    'Mr. Rowel S. Sacedor',
    'Mrs. Esperanza D. Sacedor',
    'Mr. Gregg Dagani',
    'Mrs. Connie S. Dagani',
    'Mr. Joseph S. Sacedor',
    'Mrs. Malou S. Sacedor',
    'Mr. Michael S. Sacedor',
    'Mrs. Tennie Rose J. Sacedor',
    'Mr. Noelito Linao',
    'Mrs. Rovielle Linao',
  ],
  bestMan: [
    'Mr. Rinan V. Estrera',
  ],
  maidOfHonor: [
    'Dr. Mae Charisse A. Bernardes'
  ],
  matronOfHonor: [
    'Ms. Jean Marie Bernardes-Cole'
  ],
  groomsmen: [
    'Mr. Nick Orland V. Sacedor',
    'Mr. Loyd Albert V. Sacedor',
    'Mr. Leandrei Von L. Tonalete',
    'Mr. John Paul A. Adobo',
  ],
  bridesmaids: [
    'Mrs. Chonelyn A. Estrera',
    'Ms. Krasnava D. Pedrera',
    'Ms. Kheena Machete',
    'Ms. Efamae Kaecy D. Grisonez'
  ],
  secondarySponsors: {
    candle: [
      'Mr. Lent Del Rosario',
      'Mrs. Stephanie Del Rosario'
    ],
    cord: [
      'Mr. Elbert S. Coma',
      'Ms. Grace S. Benaro'
    ],
    veil: [
      'Mr. Lester Walden M. Vaporoso',
      'Mrs. Iris A. Vaporoso'
    ],
  },
  ringBearer: [
    'Daryl Joe C. Adobo'
  ],
  bibleBearer: [
    'Lee Axel C. Demate'
  ],
  coinBearer: [
   'Orlando D. Sacedor Jr.'
  ],
  flowerGirls: [
    'Esmeralda S. Cabilin',
    'Hope Precious C. Abenoja',
    'Cessna Avery A. Vaporoso',
    'Athaliah Cielle A. Estrera'
  ],
  littleBride: [
    'Deanielle Adira B. Cole'
  ],
} as const

type EntourageSection =
  | { title: string; kind: 'simple'; names: readonly string[] }
  | { title: string; kind: 'columns'; names: readonly string[] }
  | {
      title: string
      kind: 'secondary'
      labels: Array<{ label: string; names: readonly string[] }>
    }

const SECTIONS: EntourageSection[] = [
  { title: 'Parents of the groom', kind: 'simple', names: ENTOURAGE_LIST.parentsOfTheGroom },
  { title: 'Parents of the bride', kind: 'simple', names: ENTOURAGE_LIST.parentsOfTheBride },
  { title: 'Principal sponsors', kind: 'columns', names: ENTOURAGE_LIST.principalSponsors },
  { title: 'Best man', kind: 'simple', names: ENTOURAGE_LIST.bestMan },
  { title: 'Maid of honor', kind: 'simple', names: ENTOURAGE_LIST.maidOfHonor },
  { title: 'Matron of honor', kind: 'simple', names: ENTOURAGE_LIST.matronOfHonor },
  { title: 'Groomsmen', kind: 'simple', names: ENTOURAGE_LIST.groomsmen },
  { title: 'Bridesmaids', kind: 'simple', names: ENTOURAGE_LIST.bridesmaids },
  {
    title: 'Secondary sponsors',
    kind: 'secondary',
    labels: [
      { label: 'Candle', names: ENTOURAGE_LIST.secondarySponsors.candle },
      { label: 'Cord', names: ENTOURAGE_LIST.secondarySponsors.cord },
      { label: 'Veil', names: ENTOURAGE_LIST.secondarySponsors.veil },
    ],
  },
  { title: 'Ring bearer', kind: 'simple', names: ENTOURAGE_LIST.ringBearer },
  { title: 'Bible bearer', kind: 'simple', names: ENTOURAGE_LIST.bibleBearer },
  { title: 'Coin bearer', kind: 'simple', names: ENTOURAGE_LIST.coinBearer },
  { title: 'Flower girls', kind: 'simple', names: ENTOURAGE_LIST.flowerGirls },
  { title: 'Little bride', kind: 'simple', names: ENTOURAGE_LIST.littleBride },
]

function NameList({ names }: { names: readonly string[] }) {
  const cleaned = names.map((name) => name.trim()).filter(Boolean)
  if (cleaned.length === 0) return null
  return (
    <ul className="mt-1.5 space-y-1">
      {cleaned.map((name) => (
        <li key={name} className="font-display text-[13px] leading-relaxed text-sage-700">
          {name}
        </li>
      ))}
    </ul>
  )
}

function TwoColumnNames({ names }: { names: readonly string[] }) {
  const cleaned = names.map((name) => name.trim()).filter(Boolean)
  if (cleaned.length === 0) return null
  return (
    <ul className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1">
      {cleaned.map((name) => (
        <li key={name} className="min-w-0 font-display text-[11px] leading-relaxed text-sage-700">
          {name}
        </li>
      ))}
    </ul>
  )
}

export function Entourage() {
  const [open, setOpen] = useState(false)
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus())

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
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
  }, [open])

  return (
    <>
      <motion.section
        id="entourage"
        className="mx-auto flex w-full max-w-lg flex-col items-center px-6 py-10 text-center"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <FloralDivider className="" />
        <h2 className="flex flex-col items-center text-sage-800">
          <span className="font-couple text-[2.75rem] leading-none sm:text-[3.25rem]">
            Entourage
          </span>
        </h2>
        <p className="mt-4 max-w-sm font-display text-[15px] leading-relaxed text-sage-600">
          Meet the family and friends standing with us on our wedding day.
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-6 inline-flex min-h-12 bg-sage-700 items-center justify-center border border-sage-300/70 bg-sage-300 px-6 py-3  text-xs font-semibold uppercase tracking-[0.14em] text-beige-50 transition hover:bg-sage-800 "
        
       >
          View entourage
        </button>
      </motion.section>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed z-[80] flex items-center justify-center p-3 sm:p-4"
            style={{
              top: 'calc(var(--invite-border-inset) + var(--invite-content-clip))',
              bottom: 'calc(var(--invite-border-inset) + var(--invite-content-clip))',
              left: 0,
              right: 0,
              marginInline: 'auto',
              width:
                'min(calc(100% - (var(--invite-border-inset) * 2) - (var(--invite-content-clip) * 2)), calc(var(--invite-frame-max) - (var(--invite-border-inset) * 2) - (var(--invite-content-clip) * 2)))',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              type="button"
              aria-label="Close entourage dialog"
              className="absolute inset-0 bg-beige"
              onClick={() => setOpen(false)}
            />
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative z-10 flex max-h-full w-full max-w-[min(100%,22rem)] flex-col overflow-hidden rounded-3xl bg-beige-50"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex shrink-0 items-start justify-between gap-3 border-b border-sage-100 px-5 pb-4 pt-8">
                <h3 id={titleId} className="font-display text-2xl text-sage-900">
                  Entourage
                </h3>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full border border-sage-200 p-2 text-sage-600 transition hover:bg-beige-100"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 pb-30 text-left touch-pan-y sm:px-10">
                <div className="space-y-5">
                  {SECTIONS.map((section) => (
                    <section key={section.title}>
                      <h4 className="font-display text-base font-semibold uppercase tracking-[0.08em] text-sage-800">
                        {section.title}
                      </h4>
                      {section.kind === 'simple' ? (
                        <NameList names={section.names} />
                      ) : section.kind === 'columns' ? (
                        <TwoColumnNames names={section.names} />
                      ) : (
                        <div className="mt-2 space-y-3">
                          {section.labels.map((label) => (
                            <div key={label.label}>
                              <p className="text-xs font-medium uppercase tracking-[0.14em] text-sage-500">
                                {label.label}
                              </p>
                              <NameList names={label.names} />
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
