import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, X } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { isThemeColorFaq } from '../lib/themeColors'
import type { WeddingFaq, WeddingSettings } from '../lib/types'
import { FloralDivider } from './FloralDivider'
import { ThemeColorSwatches } from './ThemeColorSwatches'

interface FaqAccordionProps {
  faqs: WeddingFaq[]
  settings: WeddingSettings | null
}

function buildFallbackFaqs(settings: WeddingSettings | null): WeddingFaq[] {
  if (!settings) return []

  const items: Array<{ question: string; answer: string }> = [
    {
      question: 'Can I bring a plus-one?',
      answer:
        'As much as we would love to celebrate with everyone, we kindly ask for your understanding that we can only accommodate the guests named in our invitations due to limited seating. Thank you so much for understanding. 🤍',
    },
    {
      question: 'Is parking available?',
      answer:
        'Yes, complimentary parking is available at the venue. We hope this makes your visit a little more convenient and comfortable.',
    },
    {
      question: 'Are children welcome?',
      answer:
        'We love little ones! However, we kindly ask that you refer to the names indicated on your invitation for the guests included in our celebration. Thank you for understanding. ',
    },
    {
      question: 'Can I take photos during the ceremony?',
      answer:
        'We would like for you to capture beautiful memories with us! However, we kindly request that you remain mindful during the ceremony and __avoid blocking__ the view of our official photographers.',
    },
    {
      question: 'What if I can no longer attend after confirming?',
      answer:
        'We completely understand that unexpected circumstances may arise. If your plans change, please kindly let us know as soon as possible. We will truly miss having you with us, but we appreciate your understanding.',
    },
    {
      question: 'Will there be a seating arrangement?',
      answer:
        'Yes! A seating arrangement will be prepared to help everyone feel comfortable and settled. Our guests are kindly requested to follow the assigned seating upon arrival. We sincerely appreciate your cooperation and understanding. We look forward to celebrating this special day with you!',
    },
    {
      question: "What if I wasn't able to RSVP but would still like to attend?",
      answer:
        'We would truly love to celebrate with you! However, we kindly ask that you contact us as soon as possible to confirm your attendance. This will allow us to check if we can still accommodate you, as seating and meals have been prepared based on the confirmed guest list. Thank you so much for understanding.',
    },
    {
      question: 'Is it okay if I leave after dinner?',
      answer:
        'We sincerely hope you can stay with us until the end of the program! We have prepard special moments and activities that we would love to share with everyone. Your presence throughout the celebration would make our day even more meaningful and memorable. We completely understand the circumstances may arise, but if possible, we would be truly happy to have you celebrate with us until the very end. Thank you for being part of our special day!',
    },
    {
      question: 'Who can I contact for questions?',
      answer: 'If you have any questions or concerns about our wedding, please feel free to reach out to either of us. We would be more than happy to assist you. 🤍',
    },
  ]

  return items
    .filter((item) => item.answer.trim().length > 0)
    .map((item, index) => ({
      id: `settings-${index}`,
      question: item.question,
      answer: item.answer,
      display_order: index + 1,
    }))
}

function linkify(text: string) {
  const parts = text.split(/(https?:\/\/[^\s]+)/g)

  return parts.map((part, index) => {
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={`${part}-${index}`}
          href={part}
          target="_blank"
          rel="noreferrer"
          className="text-sage-700 underline decoration-sage-300 underline-offset-2 hover:text-sage-900"
        >
          Open in Google Maps
        </a>
      )
    }
    return <span key={`${part}-${index}`}>{formatInline(part, `${index}`)}</span>
  })
}

/** Supports __underlined phrase__ with the invitation underline style. */
function formatInline(text: string, keyPrefix: string) {
  const parts = text.split(/(__[^_]+__)/g)
  return parts.map((part, index) => {
    const underlined = part.match(/^__(.+)__$/)
    if (underlined) {
      return (
        <span
          key={`${keyPrefix}-u-${index}`}
          className="font-semibold text-sage-800 underline decoration-sage-400/70 underline-offset-2"
        >
          {underlined[1]}
        </span>
      )
    }
    return <span key={`${keyPrefix}-t-${index}`}>{part}</span>
  })
}

export function FaqAccordion({ faqs, settings }: FaqAccordionProps) {
  const [open, setOpen] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  const items = useMemo(() => {
    return faqs.length > 0 ? faqs : buildFallbackFaqs(settings)
  }, [faqs, settings])

  useEffect(() => {
    if (!open) {
      setOpenId(null)
      return
    }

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

  if (items.length === 0) return null

  return (
    <>
      <motion.section
        id="faqs"
        className="mx-auto flex w-full max-w-lg flex-col items-center px-6 py-10 text-center"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <FloralDivider className="" />
        <h2 className="font-display italic text-[25px] font-medium  tracking-[0.14em] text-sage-900 sm:text-[26px]">
          FAQs
        </h2>
        
        <p className="mt-4 max-w-sm font-display text-[15px] leading-relaxed text-sage-600">
          A few notes to help you feel prepared for our celebration.
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-6 inline-flex min-h-12 bg-sage-700 items-center justify-center border border-sage-300/70 bg-sage-300 px-6 py-3  text-xs font-semibold  tracking-[0.14em] text-beige-50 transition hover:bg-sage-800 "
        >
          VIEW FAQs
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
              aria-label="Close FAQs dialog"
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
                  FAQs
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

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-2 pb-30 text-left touch-pan-y sm:px-6">
                <div className="divide-y divide-sage-100">
                  {items.map((faq) => {
                    const isExpanded = openId === faq.id
                    return (
                      <div key={faq.id} className="py-1">
                        <button
                          type="button"
                          className="flex w-full items-start justify-between gap-3 py-3 text-left transition hover:text-sage-700"
                          aria-expanded={isExpanded}
                          onClick={() => setOpenId(isExpanded ? null : faq.id)}
                        >
                          <span className="font-display text-[15px] font-semibold leading-snug text-sage-800">
                            {faq.question}
                          </span>
                          <ChevronDown
                            className={`mt-0.5 h-4 w-4 shrink-0 text-sage-500 transition-transform duration-300 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {isExpanded ? (
                            <motion.div
                              key="content"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.28, ease: 'easeInOut' }}
                              className="overflow-hidden"
                            >
                              <div className="pb-3 whitespace-pre-line font-display text-[13px] leading-relaxed text-sage-700">
                                {linkify(faq.answer)}
                                {isThemeColorFaq(faq.question) ? <ThemeColorSwatches /> : null}
                              </div>
                            </motion.div>
                          ) : null}
                        </AnimatePresence>
                      </div>
                    )
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
