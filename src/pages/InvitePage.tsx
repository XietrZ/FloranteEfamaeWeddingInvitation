import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { GuestInvitation } from '../components/GuestInvitation'
import { RsvpSection } from '../components/RsvpSection'
import { fetchInvitation } from '../lib/api'
import type { GuestPublic, InvitationPayload } from '../lib/types'

export function InvitePage() {
  const { token = '' } = useParams()
  const [payload, setPayload] = useState<InvitationPayload | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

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
    <GuestInvitation
      settings={settings}
      faqs={faqs}
      guestName={guest.guest_name.trim()}
      rsvp={
        <RsvpSection
          token={token}
          guest={guest}
          settings={settings}
          onGuestUpdate={handleGuestUpdate}
        />
      }
    />
  )
}
