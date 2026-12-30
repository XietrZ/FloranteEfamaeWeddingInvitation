import { motion } from 'framer-motion'
import { CoupleNames } from './CoupleNames'

interface ThankYouProps {
  coupleNames: string
}

const THANK_YOU_MESSAGE = [
  'As we begin this beautiful new chapter of our lives, our hearts are filled with gratitude for the love, prayers, and support that surround us.',
  'Thank you for being part of our journey. We are truly looking forward to celebrating this special day with you. Your presence would mean more than words can express, and we hope to create beautiful memories that we will cherish forever.',
  'As we celebrate God\'s faithfulness and the beginning of our life together, we pray that this day will be filled with love, laughter, and beautiful memories.',
  'With all our love and gratitude,',
] as const

export function ThankYou({ coupleNames }: ThankYouProps) {
  return (
    <motion.section
      id="thanks"
      className="mx-auto flex w-full max-w-lg flex-col items-center px-6 pb-10 pt-6 text-center"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <h2 className="font-couple text-[1.325rem] text-sage-600 sm:text-[52px]">With Grateful Hearts</h2>

      <div className="mt-7 max-w-[22rem] space-y-5 sm:max-w-sm">
        {THANK_YOU_MESSAGE.map((paragraph) => (
          <p
            key={paragraph}
            className="font-display text-[15px] font-normal leading-[1.25] text-sage-700 sm:text-base sm:leading-[1.28]"
          >
            {paragraph}
          </p>
        ))}
      </div>

      <CoupleNames
        as="h1"
        script="italianno"
        layout="inline"
        names={coupleNames}
        className="mt-6 w-full max-w-[22rem] text-[1.35rem] text-sage-600 sm:max-w-sm sm:text-[1.5rem]"
      />

      <p className="mt-20 font-display text-base leading-snug text-sage-900">
        #JOYfulALVINturewiththeYAN
      </p>
    </motion.section>
  )
}
