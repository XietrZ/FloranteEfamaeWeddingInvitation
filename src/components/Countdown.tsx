import { useEffect, useState } from 'react'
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
    <section className="mx-auto max-w-lg px-6 py-4 text-center">
      <FloralDivider className="" />

      <p className="mb-4 text-xs font-medium uppercase tracking-[0.28em] text-sage-500">
       
      </p>
      <h2 className="flex flex-col items-center text-sage-800">
        <span className="font-couple -mt-1 mb-2 text-[2.0rem] leading-none sm:text-[2.75rem]">
        {remaining.passed ? 'Celebrating' : 'Counting Down'}
        </span>
      </h2>
      {remaining.passed ? (
        <p className="font-display text-2xl text-sage-800">The day has arrived</p>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          {units.map((unit) => (
            <div key={unit.label} className="rounded-2xl bg-beige-100 px-2 py-4 shadow-sm shadow-sage-900/5 backdrop-blur-sm ">
              <div className="font-display text-2xl font-medium tabular-nums text-sage-800 sm:text-3xl">
                {String(unit.value).padStart(2, '0')}
              </div>
              <div className="text-center mt-1 text-[7px] uppercase  text-sage-500" >
                {unit.label}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
