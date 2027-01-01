import { motion } from 'framer-motion'
import { getWeddingDateParts } from '../lib/weddingDetails'
import { CoupleNames } from './CoupleNames'

interface ThankYouProps {
  coupleNames: string
  weddingDate?: string
}

const THANK_YOU_MESSAGE = [
  'Thank you for being part of our special day!',
] as const

export function ThankYou({ coupleNames, weddingDate }: ThankYouProps) {
  const date = weddingDate ? getWeddingDateParts(weddingDate) : null

  return (
    <motion.footer
      id="thanks"
      className="guest-section mx-auto flex w-full max-w-2xl flex-col items-center px-4 pb-16 pt-10 text-center sm:px-6"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <h2 className="font-script text-[2.4rem] text-sage-700 sm:text-[3rem]">With Grateful Hearts</h2>

      <div className="mt-7 max-w-xl space-y-5">
        {THANK_YOU_MESSAGE.map((paragraph) => (
          <p
            key={paragraph}
            className="font-display text-base leading-relaxed text-sage-700"
          >
            {paragraph}
          </p>
        ))}
      </div>

      <CoupleNames
        as="p"
        names={coupleNames}
        className="mt-6 w-full max-w-md text-[1.7rem] text-sage-700 sm:text-[2rem]"
      />

      {date ? (
        <p className="mt-3 font-display text-sm uppercase tracking-[0.18em] text-gold-600">
          {date.shortDate}
        </p>
      ) : null}

      <p className="mt-12 font-display text-base leading-snug text-sage-900">
        #FloranteAndEfamae
      </p>
    </motion.footer>
  )
}
