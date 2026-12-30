import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Countdown } from '../components/Countdown'
import { CurtainOpening } from '../components/CurtainOpening'
import { DressCode } from '../components/DressCode'
import { Entourage } from '../components/Entourage'
import { FaqAccordion } from '../components/FaqAccordion'
import { Gallery } from '../components/Gallery'
import { GiftGuide } from '../components/GiftGuide'
import { DeckledBorder } from '../components/DeckledBorder'
import { InviteIntroWithGuestName } from '../components/InviteIntroWithGuestName'
import { MusicToggle } from '../components/MusicToggle'
import { Programme } from '../components/Programme'
import { RsvpSection } from '../components/RsvpSection'
import { SectionPager } from '../components/SectionPager'
import { ThankYou } from '../components/ThankYou'
import { Venue } from '../components/Venue'
import { fetchInvitation } from '../lib/api'
import type { GuestPublic, InvitationPayload } from '../lib/types'

export function InvitePage() {
  const { token = '' } = useParams()
  const [payload, setPayload] = useState<InvitationPayload | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [opened, setOpened] = useState(false)

  useEffect(() => {
    let active = true

    async function load() {
      if (!token) {
        setError('This invitation link is incomplete.')
        setLoading(false)
        return
      }

      try {
        const data = await fetchInvitation(token)
        if (!active) return
        setPayload(data)
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Invitation could not be found.')
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [token])

  const handleGuestUpdate = (guest: GuestPublic) => {
    setPayload((current) => (current ? { ...current, guest } : current))
  }

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center">
        <p className="text-sm uppercase tracking-[0.24em] text-sage-500">Preparing your invitation</p>
      </div>
    )
  }

  if (error || !payload?.settings) {
    return (
      <main className="flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-3xl text-sage-900">Invitation unavailable</h1>
        <p className="mt-4 max-w-md text-sage-700">{error ?? 'Wedding details are not ready yet.'}</p>
      </main>
    )
  }

  const { guest, settings, faqs } = payload

  return (
    <div className="invite-shell relative">
      <DeckledBorder />

      {!opened && (
        <CurtainOpening
          coupleNames={settings.couple_names}
          weddingDate={settings.wedding_date}
          onOpened={() => {
            const viewport = document.querySelector('.invite-viewport')
            if (viewport instanceof HTMLElement) viewport.scrollTop = 0
            setOpened(true)
          }}
        />
      )}

      {opened ? <MusicToggle /> : null}

      <div className="invite-viewport">
        <motion.main
          className="relative"
          initial={{ opacity: 0 }}
          animate={{ opacity: opened ? 1 : 0.35 }}
          transition={{ duration: 0.6 }}
        >
          <SectionPager active={opened}>
            <InviteIntroWithGuestName guest={guest} settings={settings} />
            <Countdown weddingDate={settings.wedding_date} />
            <Programme />
            <Entourage />
            <Venue settings={settings} />
            <DressCode settings={settings} />
            <GiftGuide />
            <RsvpSection
              token={token}
              guest={guest}
              settings={settings}
              onGuestUpdate={handleGuestUpdate}
            />
            <Gallery />
            <FaqAccordion faqs={faqs} settings={settings} />
            <ThankYou coupleNames={settings.couple_names} />
          </SectionPager>
        </motion.main>
      </div>
    </div>
  )
}
