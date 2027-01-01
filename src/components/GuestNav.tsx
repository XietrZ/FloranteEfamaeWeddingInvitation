import { useEffect, useState } from 'react'

export interface GuestNavItem {
  id: string
  label: string
}

interface GuestNavProps {
  coupleNames: string
  items: GuestNavItem[]
  showRsvpShortcut?: boolean
}

export function GuestNav({ coupleNames, items, showRsvpShortcut = false }: GuestNavProps) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? '')

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((node): node is HTMLElement => Boolean(node))

    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) setActiveId(visible.target.id)
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0.15, 0.35, 0.6] },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [items])

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-sage-200/70 bg-ivory/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => scrollTo('invitation')}
          className="min-w-0 flex-1 truncate font-script text-[1.45rem] text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-400 sm:flex-none sm:text-2xl"
        >
          {coupleNames}
        </button>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Invitation sections">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className={`whitespace-nowrap rounded-full px-2.5 py-2 text-[10px] font-medium uppercase tracking-[0.12em] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-400 ${
                activeId === item.id
                  ? 'bg-sage-700 text-ivory'
                  : 'text-sage-700 hover:bg-sage-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {showRsvpShortcut ? (
          <button
            type="button"
            onClick={() => scrollTo('rsvp')}
            className="rounded-full bg-sage-700 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory lg:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-400"
          >
            RSVP
          </button>
        ) : (
          <span className="lg:hidden" />
        )}
      </div>
    </header>
  )
}
