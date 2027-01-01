import { motion } from 'framer-motion'
import type { WeddingSettings } from '../lib/types'
import { getWeddingDateParts, splitCoupleNames } from '../lib/weddingDetails'
import { BotanicalSpray } from './BotanicalSpray'

interface InvitationCoverProps {
  settings: WeddingSettings
}

function GoldFrame() {
  return (
    <div className="pointer-events-none absolute inset-[6.5%] text-gold-500" aria-hidden>
      <div className="absolute inset-0 border border-current" />
      <div className="absolute inset-[3%] rotate-[6.5deg] border border-current" />
    </div>
  )
}

export function InvitationCover({ settings }: InvitationCoverProps) {
  const names = splitCoupleNames(settings.couple_names)
  const date = getWeddingDateParts(settings.wedding_date)
  const ceremony = [settings.ceremony_location, settings.ceremony_address]
    .filter(Boolean)
    .join(', ')
  const reception = [settings.reception_location, settings.reception_address]
    .filter(Boolean)
    .join(', ')

  return (
    <section id="invitation" className="guest-section scroll-mt-20 px-4 py-10 sm:px-6 sm:py-14">
      <motion.article
        className="invitation-card relative mx-auto min-h-[48rem] w-full max-w-[28rem] overflow-hidden px-10 pb-32 pt-20 text-center sm:min-h-[52rem] sm:max-w-[32rem] sm:px-14 sm:pb-36 sm:pt-24"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <BotanicalSpray className="pointer-events-none absolute -left-8 -top-6 h-40 w-40 sm:h-48 sm:w-48" />
        <BotanicalSpray
          flip
          className="pointer-events-none absolute -right-8 -top-4 h-36 w-36 sm:h-44 sm:w-44"
        />
        <BotanicalSpray className="pointer-events-none absolute -bottom-8 -left-10 h-40 w-40 sm:h-48 sm:w-48" />
        <GoldFrame />

        <div className="relative z-10">
          <p className="font-display text-[0.68rem] font-medium uppercase tracking-[0.28em] text-gold-600 sm:text-[0.74rem]">
            By the grace of God
          </p>
          <p className="mt-1 font-display text-[0.72rem] font-medium uppercase tracking-[0.32em] text-gold-600">
            We,
          </p>

          <h1 className="mt-4 font-script text-[clamp(2.8rem,11vw,4.1rem)] leading-[0.88] text-ink">
            {names.groom}
          </h1>
          <p className="my-1 font-script text-[2.1rem] leading-none text-ink">&</p>
          <p className="font-script text-[clamp(2.5rem,10vw,3.7rem)] leading-[0.9] text-ink">
            {names.bride || settings.couple_names}
          </p>

          <p className="mx-auto mt-5 max-w-[16.5rem] font-display text-[0.68rem] font-medium uppercase leading-relaxed tracking-[0.12em] text-gold-600 sm:max-w-[18.5rem] sm:text-[0.74rem]">
            {settings.invitation_message}
          </p>

          {date ? (
            <div className="mx-auto mt-6 max-w-[18rem]">
              <p className="font-display text-sm font-semibold uppercase tracking-[0.28em] text-ink">
                {date.month}
              </p>
              <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <div className="border-y border-ink/70 py-1">
                  <p className="font-display text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-gold-600">
                    {date.weekday}
                  </p>
                </div>
                <p className="font-display text-5xl font-semibold leading-none text-ink sm:text-6xl">
                  {date.day}
                </p>
                <div className="border-y border-ink/70 py-1">
                  <p className="font-display text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-gold-600">
                    At {date.cardTime}
                  </p>
                </div>
              </div>
              <p className="mt-2 font-display text-sm font-semibold tracking-[0.22em] text-ink">
                {date.year}
              </p>
            </div>
          ) : null}

          {ceremony ? (
            <p className="mx-auto mt-6 max-w-[18rem] font-display text-[0.78rem] font-semibold uppercase leading-relaxed tracking-[0.08em] text-ink sm:text-sm">
              {ceremony}
            </p>
          ) : null}

          {reception ? (
            <div className="mt-4">
              <p className="font-script text-[1.55rem] leading-none text-ink">
                Reception will follow at
              </p>
              <p className="mx-auto mt-2 max-w-[14.5rem] font-display text-[0.78rem] font-semibold uppercase leading-relaxed tracking-[0.08em] text-ink sm:text-sm">
                {reception}
              </p>
            </div>
          ) : null}
        </div>

        <img
          src="/couple-photo.png"
          alt="Florante and Efamae Kaecy"
          className="absolute bottom-4 right-4 z-20 h-[5.6rem] w-[5.6rem] rounded-full object-cover shadow-[0_8px_18px_rgba(42,53,42,0.18)] ring-2 ring-ivory sm:bottom-5 sm:right-5 sm:h-28 sm:w-28"
        />
      </motion.article>
    </section>
  )
}
