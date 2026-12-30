import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { WeddingSettings } from '../lib/types'
import { CoupleNames } from './CoupleNames'
import { FloralDivider } from './FloralDivider'

interface InvitationIntroProps {
  settings: WeddingSettings
  guestName?: string
  children?: ReactNode
}

function DiamondRule() {
  return (
    <div className="mt-4 mb-5 flex items-center justify-center gap-2 text-sage-500" aria-hidden>
      <span className="h-px w-8 bg-sage-400/80" />
      <span className="inline-block h-[4.5px] w-[4.5px] rotate-45 border border-sage-500 bg-transparent" />
      <span className="h-px w-8 bg-sage-400/80" />
    </div>
  )
}

function LeafSprigRule() {
  return (
    <div className="mt-5 flex items-center justify-center gap-2" aria-hidden>
      <span className="h-px w-7 bg-sage-400/70" />
      <svg
        width="48"
        height="12"
        viewBox="0 0 54 14"
        fill="none"
        className="shrink-0 text-sage-600"
      >
        <path d="M2 7H52" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        <path
          d="M16 7C14.2 5.2 12.2 3.8 9.8 3.2C12.4 3.9 14.5 5.2 16 7Z"
          stroke="currentColor"
          strokeWidth="1.05"
        />
        <path
          d="M16 7C14.2 8.8 12.2 10.2 9.8 10.8C12.4 10.1 14.5 8.8 16 7Z"
          stroke="currentColor"
          strokeWidth="1.05"
        />
        <path
          d="M22 7C20.6 5.5 19 4.4 17 4C19.2 4.6 20.8 5.6 22 7Z"
          stroke="currentColor"
          strokeWidth="1.05"
        />
        <path
          d="M22 7C20.6 8.5 19 9.6 17 10C19.2 9.4 20.8 8.4 22 7Z"
          stroke="currentColor"
          strokeWidth="1.05"
        />
        <path
          d="M27 7C26.2 5.9 25.2 5.2 24 5C25.3 5.3 26.2 6 27 7Z"
          stroke="currentColor"
          strokeWidth="1.05"
        />
        <path
          d="M27 7C26.2 8.1 25.2 8.8 24 9C25.3 8.7 26.2 8 27 7Z"
          stroke="currentColor"
          strokeWidth="1.05"
        />
        <path
          d="M32 7C33.4 5.5 35 4.4 37 4C34.8 4.6 33.2 5.6 32 7Z"
          stroke="currentColor"
          strokeWidth="1.05"
        />
        <path
          d="M32 7C33.4 8.5 35 9.6 37 10C34.8 9.4 33.2 8.4 32 7Z"
          stroke="currentColor"
          strokeWidth="1.05"
        />
        <path
          d="M38 7C39.8 5.2 41.8 3.8 44.2 3.2C41.6 3.9 39.5 5.2 38 7Z"
          stroke="currentColor"
          strokeWidth="1.05"
        />
        <path
          d="M38 7C39.8 8.8 41.8 10.2 44.2 10.8C41.6 10.1 39.5 8.8 38 7Z"
          stroke="currentColor"
          strokeWidth="1.05"
        />
        <circle cx="27" cy="7" r="1" fill="currentColor" />
      </svg>
      <span className="h-px w-7 bg-sage-400/70" />
    </div>
  )
}

export function InvitationIntro({ settings, guestName, children }: InvitationIntroProps) {
  return (
    <section className="relative flex flex-col items-center justify-center px-6 pt-10">
      <motion.div
        className="mx-auto w-full max-w-xl text-center"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="font-display text-[1.35rem] italic leading-snug text-sage-700 sm:text-[1.6rem]">
          {guestName ? `Dear ${guestName},` : 'Together with their families'}
        </p>

        <DiamondRule />

        <CoupleNames
          as="h1"
          script="italianno"
          names={settings.couple_names}
          className="text-[clamp(2.6rem,11vw,3.85rem)] text-sage-900"
        />

        <div className="mt-7 font-display text-[0.7rem] font-normal uppercase tracking-[0.28em] text-sage-600 [font-variant-numeric:lining-nums] sm:text-[0.75rem]">
          <p>December 02, 2026</p>
          <p className="mt-1">Wednesday at 1 PM</p>
        </div>

        <LeafSprigRule />

        <p className="mx-auto mt-5 max-w-sm font-display text-[1.05rem] italic leading-[1.55] text-sage-700 sm:max-w-md sm:text-[1.15rem]">
          {settings.invitation_message}
        </p>

        {children && (
          <>
            <FloralDivider className="my-8" />
            {children}
          </>
        )}
      </motion.div>
    </section>
  )
}
