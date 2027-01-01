import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { submitRsvp } from '../lib/api'
import type { GuestPublic, RsvpStatus, WeddingSettings } from '../lib/types'
import { FloralDivider } from './FloralDivider'

interface RsvpSectionProps {
  token: string
  guest: GuestPublic
  settings: WeddingSettings
  onGuestUpdate: (guest: GuestPublic) => void
}

type Step = 'choose' | 'accept' | 'decline' | 'done'

export function RsvpSection({ token, guest, settings, onGuestUpdate }: RsvpSectionProps) {
  const alreadyResponded = guest.rsvp_status !== 'pending'
  const canUpdate = settings.allow_rsvp_updates || !alreadyResponded

  const [step, setStep] = useState<Step>(alreadyResponded ? 'done' : 'choose')
  const [message, setMessage] = useState(guest.personal_message ?? '')
  const [reason, setReason] = useState(guest.decline_reason ?? '')
  const partySize = guest.party_size || 0
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastStatus, setLastStatus] = useState<RsvpStatus>(guest.rsvp_status)

  const goToStep = (next: Step) => {
    setError(null)
    setStep(next)
  }

  const handleSubmit = async (status: Exclude<RsvpStatus, 'pending'>) => {
    setError(null)
    setSubmitting(true)
    try {
      const updated = await submitRsvp({
        token,
        status,
        personalMessage: message,
        declineReason: status === 'declined' ? reason : undefined,
        partySize: status === 'accepted' ? partySize : 1,
      })
      onGuestUpdate(updated)
      setLastStatus(updated.rsvp_status)
      goToStep('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="rsvp"
      className="guest-section scroll-mt-20 mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-14"
    >
      <motion.div
        className="w-full rounded-[1.8rem] border border-sage-200/80 bg-ivory/90 px-5 py-8 text-center shadow-[0_12px_30px_rgba(60,78,60,0.06)] sm:px-8"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <FloralDivider />

        <h2 className="mt-4 font-script text-[2.6rem] leading-none text-sage-800">RSVP</h2>

        <AnimatePresence mode="wait">
          {step === 'choose' && (
            <motion.div
              key="choose"
              data-rsvp-step="choose"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-5 space-y-5"
            >
              <p className="text-sm uppercase tracking-[0.2em] text-sage-600">
                Will you celebrate with us?
              </p>
              <p className="text-xs tracking-[0.2em] text-sage-600">
                Please reply by
                <br />
                <span className="font-bold text-sage-800">January 03, 2026.</span>
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => goToStep('accept')}
                  className="rounded-full bg-sage-700 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition hover:bg-sage-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
                >
                  Yes, accept with pleasure
                </button>
                <button
                  type="button"
                  onClick={() => goToStep('decline')}
                  className="rounded-full border border-sage-300 bg-white/60 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-sage-800 transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-400"
                >
                  No, regretfully decline
                </button>
              </div>
            </motion.div>
          )}

          {step === 'accept' && (
            <motion.div
              key="accept"
              data-rsvp-step="accept"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-5 space-y-5 text-left"
            >
              <p className="text-center font-display text-2xl text-sage-800">
                We are so glad you can join us
              </p>
              <label className="block text-sm text-sage-700">
                Number of guests attending
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={partySize}
                  disabled
                  className="mt-2 w-full rounded-xl border border-sage-200 bg-white/80 px-4 py-3 text-sage-900 outline-none focus:border-sage-400"
                />
              </label>
              <label className="block text-sm font-bold text-sage-700 underline">
                Please leave a message for the couple
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your warm wishes..."
                  className="mt-2 w-full resize-y rounded-xl border border-sage-200 bg-white/80 px-4 py-3 text-sage-900 outline-none focus:border-sage-400"
                />
              </label>
              {error && <p className="text-sm text-red-700">{error}</p>}
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSubmit('accepted')}
                  className="flex-1 rounded-full bg-sage-700 px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition hover:bg-sage-800 disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : 'Confirm RSVP'}
                </button>
                <button
                  type="button"
                  onClick={() => goToStep('choose')}
                  className="rounded-full px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-sage-600"
                >
                  Back
                </button>
              </div>
            </motion.div>
          )}

          {step === 'decline' && (
            <motion.div
              key="decline"
              data-rsvp-step="decline"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-5 space-y-5 text-left"
            >
              <p className="text-center font-display text-2xl text-sage-800">
                We will miss you
              </p>
              <label className="block text-sm text-sage-700">
                Why are you unable to attend?
                <textarea
                  rows={3}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Please share a brief reason..."
                  className="mt-2 w-full resize-y rounded-xl border border-sage-200 bg-white/80 px-4 py-3 text-sage-900 outline-none focus:border-sage-400"
                />
              </label>
              <label className="block text-sm text-sage-700">
                A personal message for the couple
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your warm wishes..."
                  className="mt-2 w-full resize-y rounded-xl border border-sage-200 bg-white/80 px-4 py-3 text-sage-900 outline-none focus:border-sage-400"
                />
              </label>
              {error && <p className="text-sm text-red-700">{error}</p>}
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSubmit('declined')}
                  className="flex-1 rounded-full bg-sage-700 px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-ivory transition hover:bg-sage-800 disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : 'Submit response'}
                </button>
                <button
                  type="button"
                  onClick={() => goToStep('choose')}
                  className="rounded-full px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-sage-600"
                >
                  Back
                </button>
              </div>
            </motion.div>
          )}

          {step === 'done' && (
            <motion.div
              key="done"
              data-rsvp-step="done"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-5 space-y-4"
            >
              <p className="font-display text-3xl text-sage-800">Thank you</p>
              <p className="text-sage-700">
                {lastStatus === 'accepted'
                  ? 'Your acceptance has been received with joy. We look forward to celebrating with you.'
                  : 'Your response has been received. Thank you for letting us know — you will be in our thoughts.'}
              </p>
              {guest.personal_message && (
                <p className="rounded-2xl bg-white/60 px-5 py-4 text-sm italic text-sage-700">
                  “{guest.personal_message}”
                </p>
              )}
              {canUpdate && (
                <button
                  type="button"
                  onClick={() => goToStep('choose')}
                  className="text-xs font-medium uppercase tracking-[0.18em] text-sage-600 underline-offset-4 hover:underline"
                >
                  Update your RSVP
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}
