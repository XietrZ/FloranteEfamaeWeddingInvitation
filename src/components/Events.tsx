import { motion } from 'framer-motion'
import type { WeddingSettings } from '../lib/types'
import {
  addHours,
  getWeddingDateParts,
  googleCalendarUrl,
} from '../lib/weddingDetails'
import { FloralDivider } from './FloralDivider'

interface EventsProps {
  settings: WeddingSettings
}

function EventCard({
  label,
  dateLabel,
  timeLabel,
  venue,
  address,
  mapsUrl,
  calendarUrl,
}: {
  label: string
  dateLabel: string
  timeLabel: string
  venue: string | null
  address: string | null
  mapsUrl: string | null
  calendarUrl: string
}) {
  if (!venue && !address) return null

  return (
    <article className="rounded-[1.6rem] border border-sage-200/80 bg-ivory/90 p-6 text-center shadow-[0_12px_30px_rgba(60,78,60,0.06)]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-sage-500">{label}</p>
      <h3 className="mt-3 font-display text-2xl text-sage-900">{venue}</h3>
      {address ? <p className="mt-2 font-display text-base text-sage-600">{address}</p> : null}
      <p className="mt-4 font-display text-sm uppercase tracking-[0.16em] text-gold-600">
        {dateLabel}
      </p>
      <p className="mt-1 font-display text-lg text-sage-800">{timeLabel}</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        {mapsUrl ? (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-sage-700 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory transition hover:bg-sage-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-400"
          >
            View Map
          </a>
        ) : null}
        <a
          href={calendarUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-sage-300 bg-white/70 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-800 transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-400"
        >
          Add to Calendar
        </a>
      </div>
    </article>
  )
}

export function Events({ settings }: EventsProps) {
  const date = getWeddingDateParts(settings.wedding_date)
  const dateLabel = date?.longDate ?? settings.wedding_date
  const ceremonyTime = date?.time ?? '1:00 PM'
  const location = [settings.ceremony_location, settings.ceremony_address]
    .filter(Boolean)
    .join(', ')
  const receptionLocation = [settings.reception_location, settings.reception_address]
    .filter(Boolean)
    .join(', ')

  return (
    <motion.section
      id="events"
      className="guest-section scroll-mt-20 mx-auto w-full max-w-5xl px-4 py-14 sm:px-6"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <FloralDivider />
      <h2 className="mt-4 text-center font-script text-[2.8rem] leading-none text-sage-800 sm:text-[3.3rem]">
        Events
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-center font-display text-base text-sage-600">
        Join us as we celebrate the Holy Sacrament of Matrimony and the reception that follows.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <EventCard
          label="Ceremony"
          dateLabel={dateLabel}
          timeLabel={ceremonyTime}
          venue={settings.ceremony_location}
          address={settings.ceremony_address}
          mapsUrl={settings.ceremony_maps_url}
          calendarUrl={googleCalendarUrl({
            title: `${settings.couple_names} Wedding Ceremony`,
            startIso: settings.wedding_date,
            endIso: addHours(settings.wedding_date, 1.5),
            location,
            details: settings.invitation_message,
          })}
        />
        <EventCard
          label="Reception"
          dateLabel={dateLabel}
          timeLabel="Reception will follow"
          venue={settings.reception_location}
          address={settings.reception_address}
          mapsUrl={settings.reception_maps_url}
          calendarUrl={googleCalendarUrl({
            title: `${settings.couple_names} Wedding Reception`,
            startIso: addHours(settings.wedding_date, 2),
            endIso: addHours(settings.wedding_date, 8),
            location: receptionLocation,
            details: 'Reception will follow the ceremony.',
          })}
        />
      </div>

      {settings.parking_info ? (
        <p className="mx-auto mt-6 max-w-xl text-center font-display text-sm text-sage-600">
          {settings.parking_info}
        </p>
      ) : null}
    </motion.section>
  )
}
