import { motion } from 'framer-motion'
import { FloralDivider } from './FloralDivider'

const PROGRAMME_ITEMS = [
  {
    time: '1:00 PM',
    title: 'Arrival of Guests',
    detail: 'Welcoming and seating of guests',
    icon: 'welcome' as const,
  },
  {
    time: '2:00 PM',
    title: 'Wedding Ceremony',
    detail: 'The Holy Sacrament of Matrimony',
    icon: 'ceremony' as const,
  },
  {
    time: '3:00 PM',
    title: 'Photo Session/Cocktails',
    detail: 'Cherished moments with family and friends',
    icon: 'celebration' as const,
  },
  {
    time: '4:00 PM',
    title: 'Fun and Games',
    detail: 'Laughter and joyful moments',
    icon: 'celebration' as const,
  },
  {
    time: '5:00 PM',
    title: 'Reception & Welcome',
    detail: 'A joyful gathering begins',
    icon: 'welcome' as const,
  },
  {
    time: '6:00 PM',
    title: 'First Dance',
    detail: 'Our first steps into forever, together.',
    icon: 'celebration' as const,
  },
  {
    time: '7:00 PM',
    title: 'Dinner & Celebration',
    detail: 'Sharing a meal with our loved ones',
    icon: 'celebration' as const,
  },
  {
    time: '8:00 PM',
    title: 'Messages & Wedding Traditions',
    detail:
      'Heartfelt wishes and cherished moments of love and joy. Cake cutting, toasts and special dances',
    icon: 'celebration' as const,
  },
  {
    time: '9:00 PM',
    title: 'Love, Laughter & Dancing',
    detail: 'Celebrating our new beginning',
    icon: 'celebration' as const,
  },
]

function ProgrammeIcon({ kind }: { kind: 'welcome' | 'ceremony' | 'celebration' }) {
  return (
    <span
      className="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-full border border-sage-200/80 bg-beige-50 shadow-sm shadow-sage-900/5"
      aria-hidden
    >
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="text-sage-500">
        {kind === 'welcome' && (
          <path
            d="M14 22c0-4 3-7 7-9-4-1-7-4-7-9 0 5-3 8-7 9 4 2 7 5 7 9Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        )}
        {kind === 'ceremony' && (
          <>
            <circle cx="11" cy="14" r="5" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="17" cy="14" r="5" stroke="currentColor" strokeWidth="1.4" />
          </>
        )}
        {kind === 'celebration' && (
          <>
            <path
              d="M10 8v10.5a2.5 2.5 0 1 0 2.5-2.5H12"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 8c2.2 0 4.5-1.2 6-2.5v7c-1.5 1.2-3.8 2.2-6 2.2"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
      </svg>
    </span>
  )
}

export function Programme() {
  return (
    <motion.section
      id="timeline"
      className="guest-section scroll-mt-20 mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-14 text-center sm:px-6"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <FloralDivider />
      <h2 className="flex flex-col items-center text-sage-800">
        <span className="font-display text-[13px] font-medium uppercase tracking-[0.42em] sm:text-[14px]">
          The
        </span>
        <span className="font-script -mt-1 text-[2.75rem] leading-none sm:text-[3.25rem]">
          Timeline
        </span>
      </h2>

      <p className="mt-4 font-display text-[15px] leading-relaxed text-sage-600 ">
        "A beautiful beginning to our forever, by God's grace. "
      </p>


    
    

      <div className="relative mt-8 w-full max-w-sm">
        <span
          className="pointer-events-none absolute bottom-9 left-[80px] top-9 w-px bg-sage-300/50"
          aria-hidden
        />
        <ol className="list-none p-0">
          {PROGRAMME_ITEMS.map((item) => (
            <li
              key={`${item.time}-${item.title}`}
              className="relative mt-4 flex min-h-[70px] items-start gap-9 first:mt-0"
            >
              <span
                className="pointer-events-none absolute left-[76px] top-[26px] h-[9px] w-[9px] rounded-full border border-sage-500 bg-beige-50"
                aria-hidden
              />
              <ProgrammeIcon kind={item.icon} />
              <div className="min-w-0 flex-1 pt-1 text-left">
                <p className="font-display text-[15px] font-semibold text-sage-700 [font-variant-numeric:lining-nums]">
                  {item.time}
                </p>
                <p className="font-display text-lg leading-snug text-sage-700">{item.title}</p>
                <p className="mt-0.5 font-display text-[14px] leading-snug text-sage-500">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </motion.section>
  )
}
