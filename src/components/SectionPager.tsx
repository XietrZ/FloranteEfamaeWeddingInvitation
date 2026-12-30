import { ChevronDown, ChevronUp } from 'lucide-react'
import {
  Children,
  isValidElement,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { placeRsvpSectionLayout } from './RsvpSection'

interface SectionPagerProps {
  children: ReactNode
  /** Hide navigation until the invitation is opened */
  active?: boolean
}

function getInviteScroller(): HTMLElement | null {
  return document.querySelector('.invite-viewport')
}

function clearSectionFiller(section: HTMLElement) {
  section.style.minHeight = ''
  section.style.alignItems = ''
  section.style.paddingTop = ''
  section.style.paddingBottom = ''
}

/**
 * Place a section in the burnt-border opening (.invite-viewport).
 * Short sections get filler so their box equals the opening height with
 * content centered — only that section is visible. Tall sections get no
 * filler and are shown from the top.
 * RSVP uses #rsvp height (equal padding) so content centers in the opening.
 */
function placeSectionInOpening(
  scroller: HTMLElement,
  section: HTMLElement,
  allSections: HTMLElement[],
): number {
  for (const node of allSections) {
    clearSectionFiller(node)
  }

  const openingHeight = scroller.clientHeight
  const rsvp = section.querySelector('#rsvp')

  if (rsvp instanceof HTMLElement) {
    placeRsvpSectionLayout(rsvp, openingHeight)
  } else {
    const contentHeight = section.offsetHeight
    if (contentHeight < openingHeight) {
      section.style.minHeight = `${openingHeight}px`
      section.style.alignItems = 'center'
    }
  }

  const maxTop = Math.max(0, scroller.scrollHeight - openingHeight)
  return Math.min(Math.max(0, section.offsetTop), maxTop)
}

export function SectionPager({ children, active = true }: SectionPagerProps) {
  const sections = Children.toArray(children).filter(isValidElement)
  const sectionRefs = useRef<Array<HTMLElement | null>>([])
  const pageLockRef = useRef(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [hasRsvp, setHasRsvp] = useState(false)

  const getNodes = useCallback(
    () => sectionRefs.current.filter(Boolean) as HTMLElement[],
    [],
  )

  const hasPrev = active && currentIndex > 0
  const hasNext = active && currentIndex < sections.length - 1

  const scrollToIndex = useCallback(
    (index: number, behavior: ScrollBehavior = 'smooth') => {
      const nodes = getNodes()
      if (!nodes.length) return

      const targetIndex = Math.max(0, Math.min(nodes.length - 1, index))
      const target = nodes[targetIndex]
      const scroller = getInviteScroller()

      pageLockRef.current = true
      setCurrentIndex(targetIndex)

      const release = () => {
        pageLockRef.current = false
      }

      if (scroller) {
        const top = placeSectionInOpening(scroller, target, nodes)
        scroller.scrollTo({ top, behavior })
        const onEnd = () => {
          scroller.removeEventListener('scrollend', onEnd)
          release()
        }
        scroller.addEventListener('scrollend', onEnd)
        window.setTimeout(() => {
          scroller.removeEventListener('scrollend', onEnd)
          release()
        }, 900)
        return
      }

      target.scrollIntoView({ behavior, block: 'start' })
      window.setTimeout(release, behavior === 'auto' ? 0 : 900)
    },
    [getNodes],
  )

  useEffect(() => {
    setHasRsvp(Boolean(document.getElementById('rsvp')))
  }, [sections.length, active])

  // After the envelope opens, show only the intro section in the burnt opening
  useEffect(() => {
    if (!active) return

    const scroller = getInviteScroller()
    const html = document.documentElement
    const previous = html.style.scrollBehavior
    html.style.scrollBehavior = 'auto'
    setCurrentIndex(0)

    const placeIntro = () => {
      const nodes = getNodes()
      const first = nodes[0]
      if (scroller && first) {
        const top = placeSectionInOpening(scroller, first, nodes)
        scroller.scrollTo({ top, behavior: 'auto' })
      } else if (scroller) {
        scroller.scrollTop = 0
      } else {
        html.scrollTop = 0
        document.body.scrollTop = 0
        window.scrollTo(0, 0)
      }
      html.style.scrollBehavior = previous
    }

    // Wait for layout so intro height is measurable
    const id = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(placeIntro)
    })
    return () => {
      window.cancelAnimationFrame(id)
      html.style.scrollBehavior = previous
    }
  }, [active, getNodes])

  // Keep currentIndex in sync as the one invitation page scrolls
  useEffect(() => {
    if (!active) return

    const scroller = getInviteScroller()
    if (!scroller) return

    const updateIndex = () => {
      if (pageLockRef.current) return

      const nodes = getNodes()
      if (!nodes.length) return

      const marker = scroller.scrollTop + scroller.clientHeight * 0.35
      let index = 0
      for (let i = 0; i < nodes.length; i += 1) {
        if (nodes[i].offsetTop <= marker) index = i
      }
      setCurrentIndex(index)
    }

    scroller.addEventListener('scroll', updateIndex, { passive: true })
    updateIndex()

    return () => {
      scroller.removeEventListener('scroll', updateIndex)
    }
  }, [active, getNodes, sections.length])

  const goPrev = () => {
    if (pageLockRef.current || currentIndex <= 0) return
    scrollToIndex(currentIndex - 1)
  }

  const goNext = () => {
    if (pageLockRef.current || currentIndex >= sections.length - 1) return
    scrollToIndex(currentIndex + 1)
  }

  const goRsvp = () => {
    const el = document.getElementById('rsvp')
    if (!el) return

    const section = el.closest('.invite-section')
    const nodes = getNodes()
    const index = section ? nodes.findIndex((node) => node === section) : -1

    if (index >= 0) {
      scrollToIndex(index)
      return
    }

    const scroller = getInviteScroller()
    if (scroller && section instanceof HTMLElement) {
      pageLockRef.current = true
      const top = placeSectionInOpening(scroller, section, nodes)
      scroller.scrollTo({ top, behavior: 'smooth' })
      window.setTimeout(() => {
        pageLockRef.current = false
      }, 900)
    }
  }

  const navBtnClass =
    'fixed z-40 flex h-10 w-10 items-center justify-center rounded-full border border-beige-300/90 bg-beige-50 text-beige-500 shadow-sm shadow-sage-900/10 transition hover:bg-beige-100 hover:text-sage-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-beige-400'

  return (
    <div className="relative">
      <div className="flex flex-col">
        {sections.map((child, index) => (
          <section
            key={child.key ?? index}
            ref={(node) => {
              sectionRefs.current[index] = node
            }}
            className="invite-section flex scroll-mt-0 items-start justify-start"
          >
            <div className="w-full max-w-full">{child}</div>
          </section>
        ))}
      </div>

      {active && hasRsvp
        ? createPortal(
            <button
              type="button"
              onClick={goRsvp}
              aria-label="Jump to RSVP"
              className="invite-rsvp-btn fixed z-40 flex h-10 items-center justify-center rounded-full border border-beige-300/90 bg-beige-50 px-1 text-[11px] font-medium uppercase tracking-[0.22em] text-beige-500 shadow-sm shadow-sage-900/10 transition hover:bg-beige-100 hover:text-sage-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-beige-400"
            >
              RSVP
            </button>,
            document.body,
          )
        : null}

      {hasPrev
        ? createPortal(
            <button
              type="button"
              onClick={goPrev}
              aria-label="Go to the previous section"
              className={`invite-prev-btn ${navBtnClass}`}
            >
              <ChevronUp className="h-5 w-5" strokeWidth={1.75} />
            </button>,
            document.body,
          )
        : null}

      {hasNext
        ? createPortal(
            <button
              type="button"
              onClick={goNext}
              aria-label="Continue to next section"
              className={`invite-next-btn ${navBtnClass}`}
            >
              <ChevronDown className="h-5 w-5" strokeWidth={1.75} />
            </button>,
            document.body,
          )
        : null}
    </div>
  )
}
