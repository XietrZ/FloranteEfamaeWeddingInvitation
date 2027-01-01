import { useEffect, useState } from 'react'
import { getWeddingDateParts } from '../lib/weddingDetails'
import { FloralDivider } from './FloralDivider'

interface CountdownProps {
  weddingDate: string
}

interface Remaining {
  days: number
  hours: number
  minutes: number
  seconds: number
  passed: boolean
}

function getRemaining(target: Date): Remaining {
  const diff = target.getTime() - Date.now()
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true }
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)

  return { days, hours, minutes, seconds, passed: false }
}

export function Countdown({ weddingDate }: CountdownProps) {
  const target = new Date(weddingDate)
  const [remaining, setRemaining] = useState<Remaining>(() => getRemaining(target))
  const date = getWeddingDateParts(weddingDate)

  useEffect(() => {
    const tick = () => setRemaining(getRemaining(target))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [weddingDate])

  if (Number.isNaN(target.getTime())) return null

  const units = [
    { label: 'Days', value: remaining.days },
    { label: 'Hours', value: remaining.hours },
    { label: 'Minutes', value: remaining.minutes },
    { label: 'Seconds', value: remaining.seconds },
  ]

  return (
    <section id="countdown" className="guest-section scroll-mt-20 mx-auto max-w-3xl px-4 py-14 text-center sm:px-6">
      <FloralDivider />
      <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.28em] text-sage-500">
        Save the Date
      </p>
      <h2 className="mt-2 font-script text-[2.8rem] leading-none text-sage-800 sm:text-[3.3rem]">
        {remaining.passed ? 'Celebrating' : 'Counting Down'}
      </h2>
      {date ? (
        <p className="mt-3 font-display text-base text-sage-600">
          {date.longDate} at {date.time}
        </p>
      ) : null}
      {remaining.passed ? (
        <p className="mt-6 font-display text-2xl text-sage-800">The day has arrived</p>
      ) : (
        <div className="mx-auto mt-8 grid max-w-xl grid-cols-4 gap-2 sm:gap-4">
          {units.map((unit) => (
            <div
              key={unit.label}
              className="rounded-2xl border border-sage-200/80 bg-ivory/90 px-2 py-4 shadow-sm shadow-sage-900/5"
            >
              <div className="font-display text-2xl font-medium tabular-nums text-sage-800 sm:text-3xl">
                {String(unit.value).padStart(2, '0')}
              </div>
              <div className="mt-1 text-center text-[10px] uppercase tracking-[0.16em] text-sage-500">
                {unit.label}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
