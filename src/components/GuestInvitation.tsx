import { useMemo, useState, type ReactNode } from 'react'
// import { startWeddingMusic } from '../lib/weddingMusic'
import type { WeddingFaq, WeddingSettings } from '../lib/types'
import { Countdown } from './Countdown'
// import { DressCode } from './DressCode'
import { Entourage } from './Entourage'
import { Events } from './Events'
import { FaqAccordion } from './FaqAccordion'
import { Gallery } from './Gallery'
// import { GiftGuide } from './GiftGuide'
import { GuestNav, type GuestNavItem } from './GuestNav'
import { InvitationCover } from './InvitationCover'
import { LandingCover } from './LandingCover'
// import { MusicToggle } from './MusicToggle'
import { Programme } from './Programme'
import { ThankYou } from './ThankYou'

interface GuestInvitationProps {
  settings: WeddingSettings
  faqs: WeddingFaq[]
  guestName?: string
  rsvp?: ReactNode
}

export function GuestInvitation({
  settings,
  faqs,
  guestName,
  rsvp,
}: GuestInvitationProps) {
  const [opened, setOpened] = useState(false)

  const navItems = useMemo<GuestNavItem[]>(() => {
    const items: GuestNavItem[] = [
      { id: 'invitation', label: 'Invitation' },
      { id: 'entourage', label: 'Entourage' },
      { id: 'events', label: 'Events' },
      { id: 'timeline', label: 'Timeline' },
      { id: 'gallery', label: 'Gallery' },
      { id: 'dress-code', label: 'Dress Code' },
    ]
    if (rsvp) items.push({ id: 'rsvp', label: 'RSVP' })
    items.push(
      { id: 'gift-guide', label: 'Gift Guide' },
      { id: 'faqs', label: 'FAQ' },
    )
    return items
  }, [rsvp])

  if (!opened) {
    return (
      <LandingCover
        coupleNames={settings.couple_names}
        weddingDate={settings.wedding_date}
        guestName={guestName}
        onOpen={() => {
          // startWeddingMusic()
          setOpened(true)
          window.scrollTo({ top: 0, behavior: 'auto' })
        }}
      />
    )
  }

  return (
    <div className="guest-page relative min-h-[100dvh]">
      <GuestNav
        coupleNames={settings.couple_names}
        items={navItems}
        showRsvpShortcut={Boolean(rsvp)}
      />
      {/* <MusicToggle /> */}
      <main>
        <InvitationCover settings={settings} />
        <Countdown weddingDate={settings.wedding_date} />
        <Entourage />
        <Events settings={settings} />
        <Programme />
        <Gallery />
        {/* <DressCode settings={settings} /> */}
        {rsvp}
        {/* <GiftGuide /> */}
        <FaqAccordion faqs={faqs} settings={settings} />
        <ThankYou coupleNames={settings.couple_names} weddingDate={settings.wedding_date} />
      </main>
    </div>
  )
}
