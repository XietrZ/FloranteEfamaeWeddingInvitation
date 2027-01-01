const MANILA = 'Asia/Manila'

export interface WeddingDateParts {
  month: string
  weekday: string
  day: string
  year: string
  time: string
  cardTime: string
  longDate: string
  shortDate: string
}

function partsFormatter(options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-US', { timeZone: MANILA, ...options })
}

export function getWeddingDateParts(iso: string): WeddingDateParts | null {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null

  const month = partsFormatter({ month: 'long' }).format(date).toUpperCase()
  const weekday = partsFormatter({ weekday: 'long' }).format(date).toUpperCase()
  const day = partsFormatter({ day: '2-digit' }).format(date)
  const year = partsFormatter({ year: 'numeric' }).format(date)
  const time = partsFormatter({ hour: 'numeric', minute: '2-digit' }).format(date)
  const cardTime = time.replace(':00', '').toUpperCase()
  const longDate = partsFormatter({
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
  const shortDate = partsFormatter({
    month: 'long',
    day: '2-digit',
    year: 'numeric',
  }).format(date)

  return { month, weekday, day, year, time, cardTime, longDate, shortDate }
}

export function splitCoupleNames(names: string): { groom: string; bride: string } {
  const match = names.match(/^(.*?)\s*(?:&|and)\s*(.*)$/i)
  if (!match) return { groom: names.trim(), bride: '' }
  return { groom: match[1].trim(), bride: match[2].trim() }
}

export function googleCalendarUrl(input: {
  title: string
  startIso: string
  endIso: string
  location: string
  details?: string
}) {
  const start = new Date(input.startIso)
  const end = new Date(input.endIso)
  const stamp = (value: Date) =>
    value.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: input.title,
    dates: `${stamp(start)}/${stamp(end)}`,
    location: input.location,
    details: input.details ?? '',
  })

  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function addHours(iso: string, hours: number) {
  const date = new Date(iso)
  date.setHours(date.getHours() + hours)
  return date.toISOString()
}
