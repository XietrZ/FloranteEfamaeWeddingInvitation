import { useEffect, useState } from 'react'
import { GuestInvitation } from '../components/GuestInvitation'
import { fetchPublicWedding } from '../lib/api'
import type { WeddingFaq, WeddingSettings } from '../lib/types'

export function HomePage() {
  const [settings, setSettings] = useState<WeddingSettings | null>(null)
  const [faqs, setFaqs] = useState<WeddingFaq[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const data = await fetchPublicWedding()
        if (!active) return
        setSettings(data.settings)
        setFaqs(data.faqs)
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Unable to load wedding details.')
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center">
        <p className="text-sm uppercase tracking-[0.24em] text-sage-500">Loading invitation</p>
      </div>
    )
  }

  if (error || !settings) {
    return (
      <main className="flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-3xl text-sage-900">Invitation unavailable</h1>
        <p className="mt-4 max-w-md text-sage-700">{error ?? 'Wedding details are not ready yet.'}</p>
      </main>
    )
  }

  return <GuestInvitation settings={settings} faqs={faqs} />
}
