import { motion } from 'framer-motion'
import { getWeddingDateParts, splitCoupleNames } from '../lib/weddingDetails'
import { BotanicalSpray } from './BotanicalSpray'

interface LandingCoverProps {
  coupleNames: string
  weddingDate: string
  guestName?: string
  onOpen: () => void
}

export function LandingCover({
  coupleNames,
  weddingDate,
  guestName,
  onOpen,
}: LandingCoverProps) {
  const names = splitCoupleNames(coupleNames)
  const date = getWeddingDateParts(weddingDate)

  return (
    <section className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden px-6 py-16">
      <div className="guest-paper absolute inset-0" aria-hidden />
      <BotanicalSpray className="pointer-events-none absolute -left-8 -top-6 w-44 opacity-90 sm:w-56 md:w-64" />
      <BotanicalSpray
        flip
        className="pointer-events-none absolute -bottom-8 -right-6 w-44 opacity-90 [transform:scaleY(-1)] sm:w-56 md:w-64"
      />

      <motion.div
        className="relative z-10 mx-auto w-full max-w-xl text-center"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="font-display text-[0.72rem] font-medium uppercase tracking-[0.38em] text-gold-600">
          The Wedding Of
        </p>
        <h1 className="mt-5 font-script text-[clamp(3.1rem,12vw,5.4rem)] leading-[0.88] text-ink">
          <span className="block">{names.groom}</span>
          {names.bride ? (
            <>
              <span className="my-1 block font-script text-[0.62em] text-gold-600">&</span>
              <span className="block">{names.bride}</span>
            </>
          ) : null}
        </h1>
        {date ? (
          <p className="mt-5 font-display text-lg tracking-[0.08em] text-sage-700 sm:text-xl">
            {date.shortDate}
          </p>
        ) : null}
        {guestName ? (
          <div className="mt-5">
            <p className="font-display text-[0.72rem] font-medium uppercase tracking-[0.28em] text-gold-600">
              You are invited
            </p>
            <p className="mt-2 font-display text-xl italic text-sage-700 sm:text-2xl">
              {guestName}
            </p>
          </div>
        ) : (
          <p className="mt-4 font-display text-base italic text-sage-600">
            Together with their families
          </p>
        )}
        <button
          type="button"
          onClick={onOpen}
          className="mt-10 inline-flex min-h-12 items-center justify-center rounded-full bg-sage-700 px-8 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-ivory shadow-[0_10px_24px_rgba(60,78,60,0.18)] transition hover:bg-sage-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
        >
          Open Invitation
        </button>
      </motion.div>
    </section>
  )
}
