import { motion } from 'framer-motion'
import type { WeddingSettings } from '../lib/types'
import { FloralDivider } from './FloralDivider'

interface VenueProps {
  settings: WeddingSettings
}

function VenuePlace({
  location,
  address,
  mapsUrl,
}: {
  location: string | null
  address: string | null
  mapsUrl: string | null
}) {
  if (!location && !address) return null

  return (
    <div className="mt-4 flex flex-col items-center">
      {location ? (
        <h3 className="font-display text-base font-semibold uppercase tracking-[0.08em] text-sage-900">
          {location}
        </h3>
      ) : null}
      {address ? (
        <p className="mt-1 max-w-xs font-display text-sm leading-relaxed text-sage-600">{address}</p>
      ) : null}
      {mapsUrl ? (
        <a
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
          // className="mt-5 inline-flex min-h-12 w-[210px] max-w-full items-center justify-center border border-sage-300/70 bg-beige-100/80 px-6 py-3 font-display text-xs font-semibold uppercase tracking-[0.14em] text-sage-800 transition hover:bg-beige-100"
          className="mt-5 inline-flex min-h-12 bg-sage-700 items-center justify-center border border-sage-300/70 bg-sage-300 px-6 py-3  text-xs font-semibold uppercase tracking-[0.14em] text-beige-50 transition hover:bg-sage-800 "
       
        >
          View directions
        </a>
      ) : null}
    </div>
  )
}

export function Venue({ settings }: VenueProps) {
  const hasCeremony = Boolean(settings.ceremony_location || settings.ceremony_address)
  const hasReception = Boolean(settings.reception_location || settings.reception_address)

  if (!hasCeremony && !hasReception) return null

  const samePlace =
    hasCeremony &&
    hasReception &&
    settings.ceremony_location === settings.reception_location &&
    settings.ceremony_address === settings.reception_address

  return (
    <motion.section
      id="venue"
      className="mx-auto flex w-full max-w-lg flex-col items-center px-6 pb-10 pt-6 text-center"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <FloralDivider className="mt-3" />
      
      <h2 className="flex flex-col items-center text-sage-800">
        <span className="font-display text-[13px] font-medium uppercase tracking-[0.42em] sm:text-[14px] mb-3">
          The
        </span>
        <span className="font-couple -mt-1 text-[2.75rem] leading-none sm:text-[3.25rem] -ml-10">
          Venue
        </span>
      </h2>
      
      
      <p className="mt-4 max-w-sm font-display text-[15px] leading-relaxed text-sage-600">
        A beautiful place to gather,
        <br />
        celebrate, and begin our forever.
      </p>

      {samePlace ? (
        <VenuePlace
          location={settings.reception_location}
          address={settings.reception_address}
          mapsUrl={settings.reception_maps_url || settings.ceremony_maps_url}
        />
      ) : (
        <>
          {hasCeremony ? (
            <div className="mt-6 w-full">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-sage-500">
                Ceremony
              </p>
              <VenuePlace
                location={settings.ceremony_location}
                address={settings.ceremony_address}
                mapsUrl={settings.ceremony_maps_url}
              />
            </div>
          ) : null}
          {hasReception ? (
            <div className="mt-8 w-full">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-sage-500">
                Reception
              </p>
              <VenuePlace
                location={settings.reception_location}
                address={settings.reception_address}
                mapsUrl={settings.reception_maps_url}
              />
            </div>
          ) : null}
        </>
      )}

      {settings.parking_info ? (
        <p className="mt-6 max-w-sm font-display text-sm text-sage-600">{settings.parking_info}</p>
      ) : null}
    </motion.section>
  )
}
